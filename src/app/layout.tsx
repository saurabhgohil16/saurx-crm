import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { Providers } from "@/components/providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Radhe Krushna CRM - Appliance Repair SaaS",
  description: "SaaS CRM application for Radhe Krushna Refrigeration with Service Board, Invoices, and Super Admin Management.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full bg-slate-950 text-slate-100 dark" suppressHydrationWarning>
      <body className={`${inter.className} min-h-full bg-slate-950 text-slate-100 antialiased`} suppressHydrationWarning>
        <Providers>{children}</Providers>
        <Analytics />
      </body>
    </html>
  );
}
