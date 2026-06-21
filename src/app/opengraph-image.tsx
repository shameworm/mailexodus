import { ImageResponse } from "next/og";

export const alt = "mailexodus — leave your email platform, take the flows with you";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const markSvg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32' fill='none'><rect width='32' height='32' rx='7' fill='%23071316'/><path d='M7.5 22.5V9.5L13.2 16.8L18.9 9.5V22.5' stroke='%23f1ece2' stroke-width='3.2' stroke-linecap='square' stroke-linejoin='round'/><path d='M20.2 16H26.4' stroke='%2363d8b2' stroke-width='3.2' stroke-linecap='square'/><path d='M23.5 12L27.5 16L23.5 20' stroke='%2363d8b2' stroke-width='3.2' stroke-linecap='square' stroke-linejoin='miter'/></svg>`;
const markUri = `data:image/svg+xml;utf8,${markSvg}`;

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "68px 72px",
          background: "#0a181b",
          backgroundImage:
            "radial-gradient(900px 600px at 6% -10%, rgba(243,168,63,0.20), transparent 55%), radial-gradient(800px 600px at 100% 0%, rgba(99,216,178,0.16), transparent 55%)",
          color: "#f1ece2",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <img src={markUri} width={56} height={56} alt="" />
            <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: "-0.01em" }}>mailexodus</div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 20px",
              border: "1px solid rgba(241,236,226,0.18)",
              color: "#9bb0ac",
              fontSize: 22,
            }}
          >
            free · open source
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 78, fontWeight: 800, lineHeight: 1.02, letterSpacing: "-0.03em" }}>
            leave your email platform.
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 78,
              fontWeight: 800,
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
            }}
          >
            <span>take the&nbsp;</span>
            <span style={{ color: "#f3a83f" }}>flows</span>
            <span>&nbsp;with you.</span>
          </div>
          <div style={{ marginTop: 26, fontSize: 30, color: "#9bb0ac", maxWidth: 900 }}>
            Migrate contacts, segments, templates &amp; automations between email tools — over their
            APIs. Not a checklist. A command.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: "22px 26px",
            background: "#071316",
            border: "1px solid rgba(241,236,226,0.13)",
            fontFamily: "monospace",
            fontSize: 27,
          }}
        >
          <span style={{ color: "#63d8b2" }}>$</span>
          <span style={{ color: "#f1ece2" }}>mailexodus migrate</span>
          <span style={{ color: "#63d8b2" }}>--from</span>
          <span style={{ color: "#f3a83f" }}>klaviyo</span>
          <span style={{ color: "#63d8b2" }}>--to</span>
          <span style={{ color: "#f3a83f" }}>sequenzy</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
