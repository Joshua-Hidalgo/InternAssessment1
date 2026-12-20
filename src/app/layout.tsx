import type { Metadata } from "next";
import "@fontsource-variable/cinzel"; // self-hosted display font (no network needed)
import "./globals.css";

export const metadata: Metadata = {
  title: "The Keeper's Last Light | Escape Room",
  description:
    "A storm, a bolted door, and a rising tide. Solve the keeper's puzzles and escape Greywater Point Lighthouse.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
