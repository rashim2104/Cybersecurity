import type { Metadata } from "next";
import { Geist, Geist_Mono, Orbitron } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const display = Orbitron({ variable: "--font-display", weight: ["600", "800"], subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Hexa Quest",
  description: "Capture the Flag — Crypto, Forensics, OSINT, Social Engineering, Misc.",
  other: { "theme-color": "#04090d" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${display.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
