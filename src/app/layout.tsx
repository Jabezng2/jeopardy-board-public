import type { Metadata } from "next";
import { Lilita_One, Mountains_of_Christmas, Nunito } from "next/font/google";
import Script from "next/script";
import { Toaster } from "@/components/ui/sonner";
import { THEME_INIT_SCRIPT } from "@/lib/theme-config";
import "./globals.css";

// Chunky, rounded display face for dollar values, scores and headings.
const lilitaOne = Lilita_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-lilita",
});

const mountainsOfChristmas = Mountains_of_Christmas({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-mountains",
});

// Rounded, friendly body face — reads well from across a room.
const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
});

export const metadata: Metadata = {
  title: "Nachos Christmas Jeopardy",
  description: "A 2-round Jeopardy board for the outreach party.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The init script sets data-theme on <html> before React hydrates,
    // so the attribute legitimately differs from the server HTML.
    <html lang="en" suppressHydrationWarning>
      <body className={`${lilitaOne.variable} ${mountainsOfChristmas.variable} ${nunito.variable} antialiased`}>
        <Script id="theme-init" strategy="beforeInteractive">
          {THEME_INIT_SCRIPT}
        </Script>
        {children}
        <Toaster position="bottom-center" />
      </body>
    </html>
  );
}
