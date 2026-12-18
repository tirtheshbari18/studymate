import { NextResponse } from "next/server";
import { getAcademicHierarchy, getPlatformStats } from "@/lib/database/queries";

export async function GET() {
  const hierarchy = getAcademicHierarchy();
  const stats = getPlatformStats();
  return NextResponse.json({ hierarchy, stats });
}
