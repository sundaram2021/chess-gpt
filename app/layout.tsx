import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--display",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--body",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--notation",
});

export const metadata: Metadata = {
  title: "ChessGPT — Play Chess Against Your ChatGPT Models",
  description:
    "Sign in with ChatGPT, choose any model available in your session, and play a tournament-grade game of chess.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-dvh bg-[#F7F5F0] font-sans text-[#18181B] antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
