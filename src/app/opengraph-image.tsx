import { ImageResponse } from "next/og";
import { LOGO_SVG, svgDataUri } from "@/lib/logoSvg";

// Vorschaubild, wenn der Link geteilt wird (TikTok, Discord, WhatsApp …). Eigene Gestaltung, keine Fremdbilder.
export const alt = "Straw Hat Chat – der spoilerfreie Fan-Chat zu One Piece";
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
          alignItems: "center",
          padding: "0 64px",
          background: "linear-gradient(180deg, #0f2a4d 0%, #071a33 60%, #03101f 100%)",
          color: "#f8fafc",
          position: "relative",
        }}
      >
        {/* Wellen */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 140, background: "#0b3a5c", opacity: 0.8, display: "flex" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 70, background: "#072c4a", display: "flex" }} />
        {/* Sonne */}
        <div style={{ position: "absolute", right: 50, top: 36, width: 110, height: 110, borderRadius: 999, background: "#fbbf24", opacity: 0.35, display: "flex" }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={svgDataUri(LOGO_SVG)} width={220} height={220} alt="" />
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 44 }}>
          <div style={{ fontSize: 84, fontWeight: 900, color: "#fcd34d", letterSpacing: -2, lineHeight: 1 }}>Straw Hat Chat</div>
          <div style={{ fontSize: 38, marginTop: 18, color: "#e0f2fe" }}>Der spoilerfreie Fan-Chat zu One Piece</div>
          <div style={{ display: "flex", gap: 14, marginTop: 32, fontSize: 25 }}>
            {["KI-Chat ohne Spoiler", "Seekarte mit Routen", "9 Sprachen"].map((t) => (
              <div key={t} style={{ display: "flex", padding: "8px 20px", borderRadius: 999, background: "rgba(252, 211, 77, 0.16)", color: "#fde68a" }}>
                {t}
              </div>
            ))}
          </div>
          <div style={{ fontSize: 22, marginTop: 28, color: "#94a3b8" }}>Inoffizielles Fan-Projekt · nicht verbunden mit Shueisha oder Toei</div>
        </div>
      </div>
    ),
    size,
  );
}
