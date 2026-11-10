import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { LanguageThemeProvider } from "@/context/LanguageThemeContext";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Ortho (অর্থ) — Minimalist Personal Finance",
  description:
    "Easy, clean, minimal personal finance app with signature TK ribbon dial, day-wise history, and AI insights.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport = {
  themeColor: "#F8FAFC",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Default theme is light theme as requested!
  return (
    <html lang="en" className="light">
      <body className={`${inter.variable} bg-ortho-bg-light dark:bg-ortho-bg-dark font-sans text-gray-900 dark:text-gray-100 antialiased transition-colors`}>
        <LanguageThemeProvider>
          {children}
        </LanguageThemeProvider>
      </body>
    </html>
  );
}
