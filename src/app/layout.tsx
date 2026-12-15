import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Corrugo Chat Bot - Packaging Quotations",
  description: "Get instant quotations for corrugated box packaging from Corrugo Packaging",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
