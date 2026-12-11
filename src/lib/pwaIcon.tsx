import { ImageResponse } from "next/og";
import { LOGO_SVG_BG, svgDataUri } from "@/lib/logoSvg";

/** PNG-App-Icon in der gewünschten Größe (für das Web-App-Manifest). */
export function pwaIcon(px: number) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={svgDataUri(LOGO_SVG_BG)} width={px} height={px} alt="" />
      </div>
    ),
    { width: px, height: px },
  );
}
