import { chromium, errors, type Browser, type Page } from "playwright-core";
import { openCatMachine } from "./cat-machine";
import { isDeadAddress, startGuard } from "./guard";

function isWebAddress(url: string): boolean {
  try {
    const { protocol } = new URL(url);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}
import { KeyProblem } from "./model/key-problem";
import { squash } from "./text";
import { TooSlow, within } from "./time";

export type PageResult =
  | {
      state: "open";
      url: string;
      text: string;
      screenshot: Buffer | null;
      more: string[];
    }
  | { state: "shut" | "gone"; note: string };

export type OutboundLink = { text: string; url: string };

const ROBOT_WALL =
  /just a moment|verify you are human|enable javascript and cookies|access denied|attention required|are you a robot|unusual traffic|security checkpoint/i;
const FOR_SALE =
  /this domain (name )?(is|may be) for sale|buy this domain|make an offer on this domain/i;
const PARKED =
  /parked free|(domain|page|site) is parked|parked domain|future home of|courtesy of godaddy|get this domain/i;

const MORE_TO_READ = [
  /feature|capabilit/i,
  /how[- ]?it[- ]?works|tour|overview/i,
  /product|platform|solution|use[- ]?case/i,
  /pricing|plans/i,
];

const MAX_PAGE_TEXT = 7000;
const PAGE_TIME = 32_000;
const FIRST_BYTE_TIME = 12_000;
const READY_TIME = 7_000;
const QUIET_TIME = 2_200;
const PICTURE_TIME = 6_000;

async function openRemoteBrowser(machine: string) {
  const { browser, stop } = await openCatMachine(machine).catch((error) => {
    console.error("The browser machine didn't open", error);
    throw new KeyProblem("browser");
  });
  async function close() {
    await within(5_000, browser.close()).catch(() => undefined);
    await stop();
  }
  return { browser, close };
}

export async function openBrowser() {
  const machine = process.env.CAT_MACHINE;
  if (machine) return openRemoteBrowser(machine);

  const guard = await startGuard();
  const executablePath = process.env.BROWSER_PATH || undefined;
  const browser = await chromium.launch({
    executablePath,
    channel: executablePath ? undefined : "chrome",
    proxy: { server: guard.url, bypass: "<-loopback>" },
    args: [
      "--force-webrtc-ip-handling-policy=disable_non_proxied_udp",
      "--disable-quic",
    ],
  });

  async function close() {
    await within(5_000, browser.close()).catch(() => undefined);
    await guard.close();
  }

  return { browser, close };
}

async function withPage<T>(
  browser: Browser,
  url: string,
  work: (page: Page, status: number) => Promise<T>,
): Promise<T> {
  if (!isWebAddress(url)) throw new Error("Only http and https pages open");
  const context = await browser.newContext({
    viewport: { width: 1200, height: 800 },
    acceptDownloads: false,
    serviceWorkers: "block",
    permissions: [],
  });

  async function visit() {
    const page = await context.newPage();
    page.on("dialog", (dialog) => dialog.dismiss().catch(() => undefined));
    const response = await page.goto(url, {
      waitUntil: "commit",
      timeout: FIRST_BYTE_TIME,
    });
    await page
      .waitForLoadState("domcontentloaded", { timeout: READY_TIME })
      .then(() => page.waitForLoadState("networkidle", { timeout: QUIET_TIME }))
      .catch(() => undefined);
    return work(page, response?.status() ?? 0);
  }

  try {
    return await within(PAGE_TIME, visit());
  } finally {
    await within(3_000, context.close()).catch(() => undefined);
  }
}

async function readText(page: Page): Promise<string> {
  const text = await page.evaluate(() => {
    const description = document
      .querySelector('meta[name="description"]')
      ?.getAttribute("content");
    return [document.title, description, document.body?.innerText].join(". ");
  });
  return squash(text);
}

async function findMorePages(page: Page): Promise<string[]> {
  const links = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLAnchorElement>("a[href]")]
      .slice(0, 300)
      .map((link) => ({ text: link.innerText.slice(0, 60), url: link.href })),
  );
  const here = new URL(page.url());
  const found = new Map<string, number>();
  for (const { text, url } of links) {
    if (!URL.canParse(url)) continue;
    const target = new URL(url);
    target.hash = "";
    target.search = "";
    const isElsewhere = target.hostname !== here.hostname;
    if (isElsewhere || target.pathname === here.pathname) continue;
    const place = MORE_TO_READ.findIndex((words) =>
      words.test(`${target.pathname} ${text}`),
    );
    if (place === -1) continue;
    found.set(target.href, Math.min(place, found.get(target.href) ?? place));
  }
  return [...found]
    .sort(([, a], [, b]) => a - b)
    .map(([url]) => url)
    .slice(0, 4);
}

export async function readTextOf(
  browser: Browser,
  url: string,
): Promise<string | null> {
  try {
    return await withPage(browser, url, async (page, status) => {
      const text = await readText(page);
      const isUseless = status >= 400 || ROBOT_WALL.test(text.slice(0, 300));
      return isUseless ? null : text.slice(0, MAX_PAGE_TEXT);
    });
  } catch {
    return null;
  }
}

export async function readPage(
  browser: Browser,
  url: string,
  isLaunchLink: boolean,
): Promise<PageResult> {
  try {
    return await withPage(browser, url, async (page, status) => {
      let text = await readText(page);
      if (text.length < 200 && status < 400) {
        await page.waitForTimeout(1_800);
        text = await readText(page);
      }

      if (FOR_SALE.test(text.slice(0, 1500))) {
        return { state: "gone", note: "The domain is for sale" };
      }
      if (PARKED.test(text.slice(0, 600))) {
        return { state: "shut", note: "Only a parking page, no site" };
      }
      if (isLaunchLink && (status === 404 || status === 410)) {
        return { state: "gone", note: "The launch page is gone" };
      }
      if (ROBOT_WALL.test(text.slice(0, 300))) {
        return { state: "shut", note: "Blocks robots" };
      }
      if (status >= 400) return { state: "shut", note: `Error ${status}` };
      if (text.length < 80) {
        return { state: "shut", note: "The page came up empty" };
      }

      const screenshot = await page
        .screenshot({ type: "jpeg", quality: 62, timeout: PICTURE_TIME })
        .catch(() => null);
      const more = await findMorePages(page).catch(() => []);
      return {
        state: "open",
        url: page.url(),
        text: text.slice(0, MAX_PAGE_TEXT),
        screenshot,
        more,
      };
    });
  } catch (error) {
    if (isLaunchLink && (await isDeadAddress(url))) {
      return { state: "gone", note: "The address no longer exists" };
    }
    const isSlow =
      error instanceof errors.TimeoutError || error instanceof TooSlow;
    return {
      state: "shut",
      note: isSlow ? "Took too long to open" : "Couldn't open",
    };
  }
}

export async function readOutboundLinks(
  browser: Browser,
  url: string,
): Promise<OutboundLink[]> {
  try {
    return await withPage(browser, url, async (page) => {
      const links = await page.evaluate(() => {
        const anchors = [...document.querySelectorAll("a[href]")].slice(0, 900);
        return anchors.map((anchor) => {
          const block = anchor.closest("h2, h3, h4, li, p, td") ?? anchor;
          return {
            text: (block.textContent ?? "").slice(0, 160),
            url: (anchor as HTMLAnchorElement).href,
          };
        });
      });

      const ownHost = new URL(page.url()).hostname.replace(/^www\./, "");
      return links.filter(
        (link) => link.text.trim() && !link.url.includes(ownHost),
      );
    });
  } catch {
    return [];
  }
}
