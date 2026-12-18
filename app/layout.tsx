import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { AppProviders } from "@/components/providers/app-providers";
import { getCurrentUser } from "@/lib/auth/server";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ExamEase — Study Smarter. Write Better. Score Better.",
    template: "%s | ExamEase",
  },
  description:
    "Free chapter-wise and marks-wise examination answer workbook platform for School (Std 8–12), Diploma, Undergraduate, and Engineering students.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialUser = await getCurrentUser();

  return (
    <html lang="en" suppressHydrationWarning className={`${jakarta.variable} ${mono.variable}`}>
      <body className="min-h-screen flex flex-col font-sans antialiased selection:bg-blue-200 selection:text-slate-900 dark:selection:bg-blue-800 dark:selection:text-white">
        <AppProviders initialUser={initialUser}>
          <Navbar />
          <div className="flex-1 flex flex-col">{children}</div>
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
