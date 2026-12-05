import type { Metadata, Viewport } from "next";
import { Arvo, Source_Sans_3, Syne } from "next/font/google";
import "./globals.css";

const sourceSans = Source_Sans_3({
  variable: "--font-sans",
  subsets: ["latin"],
});

const syne = Syne({
  variable: "--font-display",
  subsets: ["latin"],
});

const arvo = Arvo({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#12100c",
};

export const metadata: Metadata = {
  appleWebApp: {
    capable: true,
    title: "Barber Hub",
    statusBarStyle: "black-translucent",
  },
  title: "The Barber Hub",
  description: "SaaS multi-tenant para barbearias",
  icons: {
    icon: [{ url: "/brand/logo-emblema.png", type: "image/png" }],
    apple: [{ url: "/icons/icon-192.png", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${sourceSans.variable} ${syne.variable} ${arvo.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
