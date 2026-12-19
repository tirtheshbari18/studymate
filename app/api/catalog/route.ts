import { NextResponse } from "next/server";
import { getAcademicHierarchy, getPlatformStats, getWebsiteSettings } from "@/lib/database/queries";

export async function GET() {
  const hierarchy = getAcademicHierarchy();
  const stats = getPlatformStats();
  const settings = getWebsiteSettings();
  return NextResponse.json({ hierarchy, stats, settings });
}
