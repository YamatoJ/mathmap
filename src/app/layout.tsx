import type { Metadata } from "next";
import { Fraunces, Nunito } from "next/font/google";
import "./globals.css";

const sans = Nunito({ subsets: ["latin"], variable: "--font-sans" });
const display = Fraunces({ subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  title: "MathMap",
  description: "Sit with Ada, a calm Grade 5–6 tutor. Talk through the ideas, then open a short activity when one would help.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${sans.variable} ${display.variable} font-sans text-ink antialiased`}>
        {children}
      </body>
    </html>
  );
}
