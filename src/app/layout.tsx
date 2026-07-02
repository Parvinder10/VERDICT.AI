import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VerdictAI | Adversarial Multi-Agent Investment Intelligence",
  description: "VerdictAI is an enterprise-grade investment research platform. Multiple specialized AI agents independently build the investment case, challenge claims, validate evidence, and deliver an objective final judge verdict.",
  keywords: ["investment research", "AI agent", "adversarial reasoning", "LangGraph", "Gemini", "finance analytics"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
        {children}
      </body>
    </html>
  );
}
