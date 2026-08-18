import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "TallyTrip — Travel together. Settle simply.", template: "%s · TallyTrip" },
  description: "Track shared trip expenses, split bills fairly, keep receipts, and settle up without awkward maths.",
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
    title: "TallyTrip — Travel together. Settle simply.",
    description: "Shared trip expenses, receipt capture, fair splits, and simple settlements.",
    images: [{ url: "/og.png", width: 1536, height: 1024, alt: "TallyTrip travel expense app" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "TallyTrip — Travel together. Settle simply.",
    description: "Shared trip expenses, receipt capture, fair splits, and simple settlements.",
    images: ["/og.png"],
  },
};

export const viewport: Viewport = { themeColor: "#143f3b", colorScheme: "light" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${geistSans.variable} ${geistMono.variable}`}>{children}</body></html>;
}
