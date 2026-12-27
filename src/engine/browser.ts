import { chromium, errors, type Browser, type Page } from "playwright-core";
import { isDeadAddress, startGuard } from "./guard";
import { squash } from "./text";

export type PageResult =
  | { state: "open"; text: string; screenshot: Buffer }
  | { state: "shut" | "gone"; note: string };

export type OutboundLink = { text: string; url: string };

const ROBOT_WALL =
  /just a moment|verify you are human|enable javascript and cookies|access denied|attention required|are you a robot|unusual traffic|security checkpoint/i;
const FOR_SALE =
  /this domain (name )?(is|may be) for sale|buy this domain|domain is parked|parked free|make an offer on this domain/i;

const MAX_PAGE_TEXT = 7000;

export async function openBrowser() {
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
    await browser.close().catch(() => undefined);
    await guard.close();
  }

  return { browser, close };
}

async function withPage<T>(
  browser: Browser,
  url: string,
  work: (page: Page, status: number) => Promise<T>,
): Promise<T> {
  const context = await browser.newContext({
    viewport: { width: 1200, height: 800 },
    acceptDownloads: false,
    serviceWorkers: "block",
    permissions: [],
  });

  try {
    const page = await context.newPage();
    page.on("dialog", (dialog) => dialog.dismiss().catch(() => undefined));
    const response = await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: 14_000,
    });
    await page
      .waitForLoadState("networkidle", { timeout: 2_200 })
      .catch(() => undefined);
    return await work(page, response?.status() ?? 0);
  } finally {
    await context.close().catch(() => undefined);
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

      const screenshot = await page.screenshot({
        type: "jpeg",
        quality: 62,
        timeout: 8_000,
      });
      return { state: "open", text: text.slice(0, MAX_PAGE_TEXT), screenshot };
    });
  } catch (error) {
    if (isLaunchLink && (await isDeadAddress(url))) {
      return { state: "gone", note: "The address no longer exists" };
    }
    const isSlow = error instanceof errors.TimeoutError;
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
