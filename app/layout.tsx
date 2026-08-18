import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "TallyTrip — Good trips. Zero money drama.", template: "%s · TallyTrip" },
  description: "Capture shared trip expenses, split every payment fairly, keep the receipts, and find the simplest way back to even.",
  applicationName: "TallyTrip",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "TallyTrip" },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "TallyTrip — Good trips. Zero money drama.",
    description: "Travel together, settle simply. Shared expenses, clear splits, saved receipts, and fewer repayments.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "TallyTrip shared travel expense app" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "TallyTrip — Good trips. Zero money drama.",
    description: "Travel together, settle simply. Shared expenses, clear splits, saved receipts, and fewer repayments.",
    images: ["/og.png"],
  },
};

export const viewport: Viewport = { themeColor: "#143f3b", colorScheme: "light" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${geistSans.variable} ${geistMono.variable}`}>{children}</body></html>;
}
