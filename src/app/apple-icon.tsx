import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const markSvg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32' fill='none'><rect width='32' height='32' rx='7' fill='%23071316'/><path d='M5.5 10.4C5.5 7.7 7.7 5.5 10.4 5.5H21.2L17.8 8.9H10.7C9.5 8.9 8.9 9.5 8.9 10.7V21.3C8.9 22.5 9.5 23.1 10.7 23.1H16.5L13.1 26.5H10.4C7.7 26.5 5.5 24.3 5.5 21.6V10.4Z' fill='%23f3a83f'/><path d='M22.1 5.5H23.6C26.3 5.5 28.5 7.7 28.5 10.4V21.6C28.5 24.3 26.3 26.5 23.6 26.5H20.9L17.5 23.1H23.3C24.5 23.1 25.1 22.5 25.1 21.3V10.7C25.1 9.5 24.5 8.9 23.3 8.9H18.7L22.1 5.5Z' fill='%2363d8b2'/><path d='M16.1 15.3H22.8V12.2L28.6 17L22.8 21.8V18.7H16.1Z' fill='%2363d8b2'/><rect x='10.4' y='12.2' width='13.1' height='9.5' rx='1.2' fill='%23f1ece2'/><path d='M10.8 13.7L17.1 18.7C17.7 19.2 18.3 19.2 18.9 18.7L23.1 15.4' stroke='%23071316' stroke-width='1.75' stroke-linecap='square' stroke-linejoin='round'/></svg>`;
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
