import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Samirudeen Abdulateef — IT Business Analyst & Product Manager",
  description:
    "Portfolio & CV of Samirudeen Abdulateef — IT Business Analyst, Product Manager, QA Specialist & ISO 27001 Governance Lead.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <body className="min-h-screen bg-[var(--bg-void)] text-[var(--text-primary)] antialiased selection:bg-[var(--accent-glow)] selection:text-[var(--text-primary)]">
        <div className="hx-bg-grain no-print" aria-hidden="true" />
        {children}
        <div className="hx-grain-overlay no-print" aria-hidden="true" />
      </body>
    </html>
  );
}
