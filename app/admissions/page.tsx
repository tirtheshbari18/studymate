import { AdmissionsClient } from "@/components/admissions/admissions-client";
import { getAcademicHierarchy, getWebsiteSettings } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admissions",
  description:
    "Admissions overview, CAP eligibility, document checklist, admission enquiry form, and DTE Code 03190 guidance for Terna Engineering College, Nerul, Navi Mumbai.",
};

export default function AdmissionsPage() {
  const settings = getWebsiteSettings();
  const hierarchy = getAcademicHierarchy();
  return <AdmissionsClient settings={settings} courses={hierarchy.courses} />;
}
