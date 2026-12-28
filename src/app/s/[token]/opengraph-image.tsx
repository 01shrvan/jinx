import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { ShareCard } from "@/components/check/share-card";
import { readColors } from "@/lib/colors";
import {
  findSharedCheck,
  hideRemovedSites,
  loadCheckState,
} from "@/server/checks";

export const dynamic = "force-dynamic";
export const alt = "An idea checked on Jinx, and how many people already do it";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const readFont = (name: string) =>
  readFile(join(process.cwd(), "src", "fonts", name));

export default async function SharedCheckImage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const shared = await findSharedCheck((await params).token);
  if (!shared) notFound();

  const [{ state }, colors, regular, bold] = await Promise.all([
    loadCheckState(shared.check.id),
    readColors(),
    readFont("e-Ukraine-Regular.otf"),
    readFont("e-Ukraine-Bold.otf"),
  ]);
  const { sites } = await hideRemovedSites(state);

  return new ImageResponse(
    <ShareCard idea={shared.idea.text} sites={sites} colors={colors} />,
    {
      ...size,
      headers: { "cache-control": "public, max-age=300" },
      fonts: [
        { name: "Ukraine", data: regular, weight: 400 },
        { name: "Ukraine", data: bold, weight: 700 },
      ],
    },
  );
}
