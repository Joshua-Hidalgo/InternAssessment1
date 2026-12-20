import type { Metadata } from "next";
import "@fontsource-variable/cinzel"; // self-hosted display font (no network needed)
import "./globals.css";

export const metadata: Metadata = {
  title: "The Keeper's Last Light | Escape Room",
  description:
    "A storm, a locked door, and rising water. Solve the puzzles and escape the lighthouse before time runs out.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
