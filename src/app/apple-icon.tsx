import { ImageResponse } from "next/og";
import { LOGO_SVG_BG, svgDataUri } from "@/lib/logoSvg";

// Icon für „Zum Home-Bildschirm hinzufügen“ auf dem iPhone.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={svgDataUri(LOGO_SVG_BG)} width={180} height={180} alt="" />
      </div>
    ),
    size,
  );
}
