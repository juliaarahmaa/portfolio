import { ImageResponse } from "next/og";

export const alt = "Julia Rahma Utami - Graphic & Social Media Designer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#fdfaff",
          padding: "72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              display: "flex",
              width: 64,
              height: 64,
              borderRadius: 20,
              backgroundColor: "#645caa",
              color: "#ffffff",
              fontSize: 36,
              fontWeight: 700,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            J
          </div>
          <div style={{ fontSize: 28, color: "#5e5877" }}>Portofolio</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 80, fontWeight: 800, color: "#2b2542", lineHeight: 1.05 }}>
            Julia Rahma Utami
          </div>
          <div style={{ marginTop: 20, fontSize: 34, color: "#645caa" }}>
            Graphic &amp; Social Media Designer
          </div>
          <div style={{ marginTop: 12, fontSize: 26, color: "#5e5877" }}>
            Bogor, Indonesia · desain grafis &amp; konten media sosial
          </div>
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <div
            style={{
              padding: "10px 22px",
              borderRadius: 9999,
              backgroundColor: "#ebc7e8",
              color: "#2b2542",
              fontSize: 22,
              fontWeight: 600,
            }}
          >
            Campaign Sosial
          </div>
          <div
            style={{
              padding: "10px 22px",
              borderRadius: 9999,
              backgroundColor: "#bface0",
              color: "#2b2542",
              fontSize: 22,
              fontWeight: 600,
            }}
          >
            Edukasi
          </div>
          <div
            style={{
              padding: "10px 22px",
              borderRadius: 9999,
              backgroundColor: "#a084ca",
              color: "#2b2542",
              fontSize: 22,
              fontWeight: 600,
            }}
          >
            Event &amp; Komunitas
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
