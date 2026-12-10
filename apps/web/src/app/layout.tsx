import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Mr00 Username Tool",
    template: "%s | Mr00 Username Tool"
  },
  description:
    "A professional Discord username generator and availability checker.",
  applicationName: "Mr00 Username Tool",
  keywords: [
    "Discord",
    "Username Generator",
    "Username Checker",
    "Discord Username",
    "Username Availability"
  ],
  robots: {
    index: true,
    follow: true
  },
  appleWebApp: {
    capable: true,
    title: "Mr00 Username Tool",
    statusBarStyle: "black-translucent"
  },
  formatDetection: {
    telephone: false,
    email: false,
    address: false
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#080a10",
  colorScheme: "dark"
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({
  children
}: Readonly<RootLayoutProps>) {
  return (
    <html lang="en" dir="ltr">
      <body>{children}</body>
    </html>
  );
}
