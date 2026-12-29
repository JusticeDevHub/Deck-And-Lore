import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Deck & Lore | Playtest table",
  description: "A simple digital table for playtesting cards and decks.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
