import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Instrument_Serif } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

const sans = Space_Grotesk({
  variable: "--font-sans-src",
  subsets: ["latin"],
  display: "swap",
});

const serif = Instrument_Serif({
  variable: "--font-serif-src",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Paras Jadhav | Full Stack  Developer",
  description:
    "Portfolio of Paras Jadhav, an IT engineering student building modern web applications with Next.js, React, Node.js and PostgreSQL.",
};

export const viewport: Viewport = {
  themeColor: "#0f2a1d",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} antialiased`}>
      <body>
        <noscript>
          <style>{`[data-preloader]{display:none!important}[data-hero-hidden],[data-line],[data-a-hidden],[data-a-line],[data-a-word],[data-a-frame],[data-a-rule],[data-a-fact-rule],[data-s-hidden],[data-s-tile],[data-s-wipe],[data-s-title],[data-s-head-rule],[data-s-rule],[data-pj-hidden],[data-pj-title],[data-pj-head-line],[data-pj-reveal],[data-pj-rule],[data-pj-head-rule],[data-c-hidden],[data-c-line],[data-c-head-rule]{opacity:1!important;transform:none!important;clip-path:none!important}`}</style>
        </noscript>
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
