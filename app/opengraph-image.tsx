import { ImageResponse } from "next/og";
import { site } from "@/lib/site";
export const alt = site.name + " — " + site.role;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";
const palette = { ink: "#1C1815", paper: "#F3EBDD", gold: "#C8A27A" };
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
      <div style={{ fontSize: 92 }}>{site.name}</div>
      <div style={{ fontSize: 34, color: palette.gold, marginTop: 20 }}>{site.role}</div>
    </div>,
    size,
  );
}
