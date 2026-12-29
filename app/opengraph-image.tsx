import { ImageResponse } from "next/og";
import { site } from "@/lib/site";
export const alt = site.name + " — " + site.role;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";
const palette = { ink: "#faf9f7", paper: "#6c1d39" };
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: palette.ink,
        color: palette.paper,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          fontSize: 92,
          letterSpacing: -4,
          background: "#fff8e9",
          padding: "10px 35px",
          transform: "rotate(-3deg)",
        }}
      >
        {site.name}
      </div>
      <div
        style={{
          fontSize: 34,
          background: palette.paper,
          padding: "8px 24px",
          color: palette.ink,
          marginTop: 20,
        }}
      >
        {site.role}
      </div>
    </div>,
    size,
  );
}
