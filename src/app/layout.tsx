import type { Metadata } from "next";
import { Archivo, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: {
    default: "InstaExchange — Fair Instagram growth",
    template: "%s · InstaExchange",
  },
  description:
    "Earn points by helping other creators, then spend them to grow your own Instagram presence through real, verified tasks.",
  applicationName: "InstaExchange",
  keywords: [
    "Instagram",
    "Followers",
    "Likes",
    "Engagement",
    "Growth",
    "Points exchange",
  ],
  authors: [{ name: "InstaExchange" }],
  robots: { index: true, follow: true },
  openGraph: {
    title: "InstaExchange — Fair Instagram growth",
    description:
      "Earn points by helping other creators, then spend them to grow your own Instagram presence through real, verified tasks.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "InstaExchange",
    description:
      "Earn points by helping other creators, then spend them to grow your own Instagram presence through real, verified tasks.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${archivo.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
