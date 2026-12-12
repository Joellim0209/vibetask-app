import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VibeTask — Production Task Manager (Neon Postgres)",
  description:
    "Full-stack task manager powered by Next.js App Router and Neon Serverless Postgres.",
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
