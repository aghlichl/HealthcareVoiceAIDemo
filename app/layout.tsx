import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const metropolis = localFont({
  src: "./fonts/Metropolis-SemiBold.otf",
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "OB/GYN Access Concierge | AI Scheduling Demo",
  description:
    "A specialty-aware voice scheduling agent for OB/GYN practices. Real-time patient intent extraction, scheduling logic, and safety escalation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${metropolis.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background">{children}</body>
    </html>
  );
}
