import { AdmissionsClient } from "@/components/admissions/admissions-client";
import { getAcademicHierarchy, getWebsiteSettings } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admissions",
  description:
    "Admissions overview, configurable courses, eligibility checklist, dates placeholder, FAQs, and enquiry form for Kasturi College of Engineering.",
};

export default function AdmissionsPage() {
  const settings = getWebsiteSettings();
  const hierarchy = getAcademicHierarchy();
  return <AdmissionsClient settings={settings} courses={hierarchy.courses} />;
}
