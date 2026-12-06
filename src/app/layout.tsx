import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "EchoCare",
  description: "Voice notes in, a clear care log and doctor-ready summary out.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-[#f7f5f1] font-sans text-stone-900 print:bg-white">
        {children}
      </body>
    </html>
  );
}
