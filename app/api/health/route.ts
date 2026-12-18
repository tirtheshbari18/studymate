import { NextResponse } from "next/server";
import { getDataMode } from "@/lib/database/mode";
import { getPlatformStats } from "@/lib/database/queries";

export async function GET() {
  const mode = getDataMode();
  const stats = getPlatformStats();
  return NextResponse.json({
    ok: true,
    mode,
    stats,
    timestamp: new Date().toISOString(),
  });
}
