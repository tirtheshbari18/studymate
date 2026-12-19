import { ContactClient } from "@/components/contact/contact-client";
import { getAcademicHierarchy, getWebsiteSettings } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact & Feedback",
  description:
    "Contact Terna Engineering College, Nerul, Navi Mumbai or submit Student, Faculty, and Visitor feedback.",
};

export default function ContactPage() {
  const settings = getWebsiteSettings();
  const h = getAcademicHierarchy();
  return <ContactClient settings={settings} departments={h.departments} />;
}
