import { HEAD, LEFT_EYE, RIGHT_EYE } from "@/components/common/cat";
import { BRAND, TAGLINE } from "@/lib/brand";
import type { Colors } from "@/lib/colors";
import { countMatches, shorten } from "@/lib/share-summary";

function drawCat({ ink, eye, sheet }: Colors): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="4 3 56 55"><path d="${HEAD}" fill="${ink}"/><path d="${LEFT_EYE}${RIGHT_EYE}" fill="${eye}"/><ellipse cx="22.5" cy="34" rx="1.7" ry="4.3" fill="${ink}"/><ellipse cx="42.5" cy="34" rx="1.7" ry="4.3" fill="${ink}"/><path d="M24.5 46.5c5 2.3 12.5 2 17.500-2.5" fill="none" stroke="${sheet}" stroke-width="1.7" stroke-linecap="round"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export function ShareCard({
  idea,
  sites,
  colors,
}: {
  idea: string;
  sites: { match?: string | null }[];
  colors: Colors;
}) {
  const { same, part } = countMatches(sites);
  const count = same || part;
  const label = same ? "already do this" : "come close";
  const single = same ? "already does this" : "comes close";
  const text = shorten(idea, 110);

  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        padding: 56,
        background: colors.moss,
        color: colors.ink,
        fontFamily: "Ukraine",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          padding: "48px 52px",
          background: colors.cream,
          border: `4px solid ${colors.ink}`,
          boxShadow: `-14px 14px 0 0 ${colors.ink}`,
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: text.length > 60 ? 54 : 68,
            fontWeight: 700,
            lineHeight: 1.15,
            letterSpacing: "-0.03em",
          }}
        >
          {text}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                alignSelf: "flex-start",
                padding: "14px 24px",
                fontSize: 38,
                fontWeight: 700,
                background: colors.eye,
                border: `4px solid ${colors.ink}`,
              }}
            >
              {count === 0
                ? "Nobody turned up"
                : `${count} ${count === 1 ? single : label}`}
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 26,
                fontSize: 26,
                fontWeight: 400,
                color: colors.graphite,
              }}
            >
              {`${BRAND} | ${TAGLINE}`}
            </div>
          </div>
          <img src={drawCat(colors)} width={204} height={200} alt="" />
        </div>
      </div>
    </div>
  );
}
