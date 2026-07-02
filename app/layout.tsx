import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", weight: ["400", "500", "700"], display: "swap" });

export const metadata: Metadata = {
  title: "Aegis — AI code reviewer",
  description:
    "Paste code and Aegis reviews it like a senior engineer: real bugs, security vulnerabilities, performance problems, and concrete fixes — with quality and security-risk scores.",
  metadataBase: new URL("https://aegis.vercel.app"),
  openGraph: {
    title: "Aegis — AI code reviewer",
    description: "Bugs, security smells, and concrete fixes — scored and explained.",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#070a09" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
