import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NetRecon Pro - Network Monitoring & Security Interface",
  description: "Advanced network reconnaissance platform featuring Nmap scheduling, precise port mapping, and active airmon-ng monitoring. Built with Next.js.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
