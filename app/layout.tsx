import type { Metadata } from "next";
import { DM_Sans, Bricolage_Grotesque } from "next/font/google";
import { QueryProvider } from "@/components/query-provider";
import { Navbar } from "@/components/navbar";
import "./globals.css";

const sans = DM_Sans({
  variable: "--font-dm",
  subsets: ["latin"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  icons: { apple: "/rd-192.png" },
  title: "RewindDays | Your cinema time machine",
  description: "Rediscover Indian cinema by the year it was released.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${sans.variable} ${bricolage.variable}`}>
      <body className="flex min-h-screen flex-col bg-background font-sans text-foreground antialiased">
        <QueryProvider>
          <Navbar />
          <div className="flex-1">{children}</div>
        </QueryProvider>
      </body>
    </html>
  );
}
