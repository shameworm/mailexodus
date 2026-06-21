import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const markSvg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32' fill='none'><rect width='32' height='32' rx='7' fill='%23071316'/><path d='M7.5 22.5V9.5L13.2 16.8L18.9 9.5V22.5' stroke='%23f1ece2' stroke-width='3.2' stroke-linecap='square' stroke-linejoin='round'/><path d='M20.2 16H26.4' stroke='%2363d8b2' stroke-width='3.2' stroke-linecap='square'/><path d='M23.5 12L27.5 16L23.5 20' stroke='%2363d8b2' stroke-width='3.2' stroke-linecap='square' stroke-linejoin='miter'/></svg>`;
const markUri = `data:image/svg+xml;utf8,${markSvg}`;

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0a181b",
        }}
      >
        <img src={markUri} width={120} height={120} alt="" />
      </div>
    ),
    { ...size },
  );
}
