import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Escape Room",
  description: "Solve the puzzles and escape the facility before time runs out.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
