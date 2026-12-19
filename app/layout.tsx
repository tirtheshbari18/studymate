import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Lora, JetBrains_Mono } from "next/font/google";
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

const lora = Lora({
  subsets: ["latin"],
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
    default: "Kasturi College of Engineering — Engineering Education & Academic Portal",
    template: "%s | Kasturi College of Engineering",
  },
  description:
    "Kasturi College of Engineering institutional portal featuring academic departments, admissions information, study resources, question bank, student portal, faculty portal, and administration dashboard.",
  openGraph: {
    title: "Kasturi College of Engineering",
    description:
      "Academic portal for engineering departments, courses, study resources, notices, campus life, and student/faculty services.",
    type: "website",
    siteName: "Kasturi College of Engineering",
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
    "@type": "EducationalOrganization",
    name: settings.college_name,
    description: settings.tagline,
    email: settings.contact_email,
    telephone: settings.contact_phone,
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${jakarta.variable} ${lora.variable} ${mono.variable}`}
    >
      <body className="min-h-screen flex flex-col font-sans antialiased selection:bg-[#c89b3c]/30 selection:text-[#0b1f3a] dark:selection:bg-[#c89b3c]/40 dark:selection:text-white">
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
