import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Aegis — AI code reviewer";

export default function OG() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "linear-gradient(135deg, #070a09 0%, #0b1a12 60%, #08140f 100%)",
          color: "#e9efec",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 30, color: "#4ade80", letterSpacing: 4 }}>AEGIS</div>
        <div style={{ fontSize: 74, fontWeight: 700, marginTop: 12 }}>AI code reviewer</div>
        <div style={{ fontSize: 32, marginTop: 18, color: "#b2bdb7" }}>
          Bugs · security · performance — scored, explained, with fixes
        </div>
      </div>
    ),
    { ...size },
  );
}
