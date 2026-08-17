import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AppProviders } from "@/context/AppProviders";
import { LoadOverlay, TapeToast } from "@/components/LoadOverlay";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Albie",
  description: "Race-day wind. What it will do. How to sail it.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`} data-theme="dark">
      <body className="min-h-full font-[family-name:var(--font-inter)]">
        <AppProviders>
          {children}
          <LoadOverlay />
          <TapeToast />
        </AppProviders>
      </body>
    </html>
  );
}
