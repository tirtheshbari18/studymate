import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Source_Serif_4, JetBrains_Mono } from "next/font/google";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { AppProviders } from "@/components/providers/app-providers";
import { getCurrentUser } from "@/lib/auth/server";
import { getAcademicHierarchy, getWebsiteSettings } from "@/lib/database/queries";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Terna Engineering College, Nerul, Navi Mumbai",
    template: "%s | Terna Engineering College",
  },
  description:
    "Official-style institutional web platform for Terna Engineering College (Autonomous), Nerul, Navi Mumbai — affiliated to University of Mumbai. Explore departments, admissions, academic regulations, study resources, student portal, and faculty directory.",
  openGraph: {
    title: "Terna Engineering College — Nerul, Navi Mumbai",
    description:
      "Established 1991 under Terna Public Charitable Trust. Engineering departments, admissions information, academic notices, and student academic resources.",
    type: "website",
    siteName: "Terna Engineering College, Nerul, Navi Mumbai",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialUser = await getCurrentUser();
  const settings = getWebsiteSettings();
  const hierarchy = getAcademicHierarchy();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollegeOrUniversity",
    name: settings.college_name,
    description: settings.tagline,
    email: settings.contact_email,
    telephone: settings.contact_phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Plot No. 12, Sector-22, Opposite Nerul Railway Station, Phase-II, Nerul (West)",
      addressLocality: "Navi Mumbai",
      addressRegion: "Maharashtra",
      postalCode: "400706",
      addressCountry: "IN",
    },
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${jakarta.variable} ${sourceSerif.variable} ${mono.variable}`}
    >
      <body className="min-h-screen flex flex-col font-sans antialiased bg-[var(--background)] text-[var(--foreground)] selection:bg-[#9b1c24]/15 selection:text-[#0f2544] dark:selection:bg-[#d94e56]/25 dark:selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <AppProviders initialUser={initialUser}>
          <Navbar settings={settings} departments={hierarchy.departments} />
          <div className="flex-1 flex flex-col">{children}</div>
          <Footer settings={settings} />
        </AppProviders>
      </body>
    </html>
  );
}
