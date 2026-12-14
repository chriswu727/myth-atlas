import type { Metadata } from "next";
import { Cormorant, EB_Garamond, IBM_Plex_Mono, Noto_Serif_SC } from "next/font/google";
import { dict, SITE_TITLE } from "@/lib/i18n";
import "./globals.css";
import "./journeys.css";

const display = Cormorant({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const body = EB_Garamond({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const cjk = Noto_Serif_SC({
  variable: "--font-cjk",
  weight: ["400", "600", "900"],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://myth-atlas.vercel.app"),
  title: SITE_TITLE.en,
  description: dict.tagline.en,
  openGraph: {
    type: "website",
    title: SITE_TITLE.en,
    description: dict.tagline.en,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: SITE_TITLE.en }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE.en,
    description: dict.tagline.en,
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable} ${cjk.variable} h-full`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
