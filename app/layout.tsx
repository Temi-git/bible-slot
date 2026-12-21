import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bible Slot",
  description: "Daily Bible study scheduler - Monday to Friday, 8:00 to 10:00 am",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Bible Slot",
  },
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
