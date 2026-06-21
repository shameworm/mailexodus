import { ImageResponse } from "next/og";

export const alt = "mailexodus — leave your email platform, take the flows with you";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const markSvg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32' fill='none'><rect width='32' height='32' rx='7' fill='%23071316'/><path d='M5.5 10.4C5.5 7.7 7.7 5.5 10.4 5.5H21.2L17.8 8.9H10.7C9.5 8.9 8.9 9.5 8.9 10.7V21.3C8.9 22.5 9.5 23.1 10.7 23.1H16.5L13.1 26.5H10.4C7.7 26.5 5.5 24.3 5.5 21.6V10.4Z' fill='%23f3a83f'/><path d='M22.1 5.5H23.6C26.3 5.5 28.5 7.7 28.5 10.4V21.6C28.5 24.3 26.3 26.5 23.6 26.5H20.9L17.5 23.1H23.3C24.5 23.1 25.1 22.5 25.1 21.3V10.7C25.1 9.5 24.5 8.9 23.3 8.9H18.7L22.1 5.5Z' fill='%2363d8b2'/><path d='M16.1 15.3H22.8V12.2L28.6 17L22.8 21.8V18.7H16.1Z' fill='%2363d8b2'/><rect x='10.4' y='12.2' width='13.1' height='9.5' rx='1.2' fill='%23f1ece2'/><path d='M10.8 13.7L17.1 18.7C17.7 19.2 18.3 19.2 18.9 18.7L23.1 15.4' stroke='%23071316' stroke-width='1.75' stroke-linecap='square' stroke-linejoin='round'/></svg>`;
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
