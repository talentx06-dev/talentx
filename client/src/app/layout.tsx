import type { Metadata } from "next";
import { StoreProviders } from "@/components/providers/StoreProviders";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "TalentX — Talent Development & Placement Portal",
    template: "%s | TalentX",
  },
  description: "Next-generation talent development, resume builder, assessments, and placement preparation platform.",
  icons: {
    icon: [
      { url: "/tx-logo.png", type: "image/png" },
      { url: "/icon.png", type: "image/png" },
      { url: "/favicon.ico" },
    ],
    shortcut: "/tx-logo.png",
    apple: "/tx-logo.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Josefin+Sans:wght@300;400;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-ivory text-ink">
        <StoreProviders>{children}</StoreProviders>
      </body>
    </html>
  );
}
