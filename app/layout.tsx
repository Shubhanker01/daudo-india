import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { DynamicContourMeshBackground } from "./components/DynamicContourMeshBackground";
import { CursorSpotlight } from "./components/CursorSpotlight";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Daudo India",
  description: "A running plan generator app made with Sarvam AI",
  icons: {
    icon: "/daudo_india_logo.svg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="relative min-h-full bg-slate-950">
        <DynamicContourMeshBackground />
        <div className="relative z-10 flex min-h-screen flex-col">{children}</div>
        <CursorSpotlight />
      </body>
    </html>
  );
}
