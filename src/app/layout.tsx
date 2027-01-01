import type { Metadata } from "next";
import { Archivo, Geist, Geist_Mono } from "next/font/google";
import { APP_NAME, POINTS, SITE_URL } from "@/lib/constants/app";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  // Only used for short codes, so it should not hold up the first paint.
  preload: false,
});

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `Free Instagram Like Exchange (Like for Like) · ${APP_NAME}`,
    template: `%s · ${APP_NAME}`,
  },
  description:
    `Like other creators' Instagram posts to earn points, then spend them to get likes on yours. Free to join, with ${POINTS.STARTING_BALANCE} points to start.`,
  applicationName: APP_NAME,
  // "./" means "the page being viewed", so every page names itself.
  alternates: { canonical: "./" },
  openGraph: { type: "website", siteName: APP_NAME, locale: "en_IN", url: "./" },
  twitter: { card: "summary_large_image" },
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
