import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const markSvg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32' fill='none'><path d='M8 11h7c3.3 0 6 2.7 6 6s-2.7 6-6 6H8' stroke='%23f3a83f' stroke-width='3.4' stroke-linecap='square'/><path d='M13 17h12' stroke='%2363d8b2' stroke-width='3.4' stroke-linecap='square'/><path d='M21 12l5 5-5 5' stroke='%2363d8b2' stroke-width='3.4' stroke-linecap='square' stroke-linejoin='miter'/></svg>`;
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
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={markUri} width={120} height={120} alt="" />
      </div>
    ),
    { ...size },
  );
}
