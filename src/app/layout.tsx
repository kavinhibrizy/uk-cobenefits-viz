import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UK Climate Co-Benefits Atlas",
  description: "Interactive visualization of climate action co-benefits across the UK (2025-2050)",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link href='https://api.mapbox.com/mapbox-gl-js/v3.1.2/mapbox-gl.css' rel='stylesheet' />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
