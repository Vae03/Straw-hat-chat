import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Geist_Mono, Nunito, Pirata_One } from "next/font/google";
import OceanScene from "@/components/OceanScene";
import "./globals.css";

const body = Nunito({
  variable: "--font-body",
  subsets: ["latin"],
});

const pirate = Pirata_One({
  variable: "--font-pirate",
  weight: "400",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Straw Hat Chat – der spoilerfreie Fan-Chat zu One Piece",
  description: "Inoffizieller Fan-Chat zu One Piece: Frag eine KI – spoilerfrei bis zu deiner Folge oder mit allem. Mit illustrierter Seekarte. Nicht verbunden mit Shueisha oder Toei Animation.",
};

export const viewport: Viewport = {
  themeColor: "#071a33",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="de"
      className={`${body.variable} ${pirate.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <OceanScene />
        {children}
        {/* Vercel Web Analytics + Speed Insights (im Hobby-Plan kostenlos) */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
