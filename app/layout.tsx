import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "E & E Kiddies Store | Little Styles, Big Smiles",
  description: "Discover adorable outfits, playful toys, tiny shoes and everyday essentials at E & E Kiddies Store.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
