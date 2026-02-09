import { NextResponse } from "next/server";
import { getChallengeStats } from "@/lib/google-sheets";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// Server-side cache to prevent hammering Google Sheets API
// with 1-second polling from multiple clients
interface CacheEntry {
  data: Awaited<ReturnType<typeof getChallengeStats>>;
  timestamp: number;
}

let cache: CacheEntry | null = null;
const CACHE_TTL_MS = 5000; // 5 second cache

export async function GET() {
  try {
    // Check if environment variables are configured
    if (
      !process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL ||
      !process.env.GOOGLE_PRIVATE_KEY ||
      !process.env.GOOGLE_SHEET_ID
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Google Sheets not configured. Please set environment variables.",
          data: null,
        },
        { status: 503 }
      );
    }

    const now = Date.now();

    // Return cached data if still valid
    if (cache && now - cache.timestamp < CACHE_TTL_MS) {
      return NextResponse.json({
        success: true,
        data: cache.data,
        error: null,
      });
    }

    // Fetch fresh data
    const stats = await getChallengeStats();

    // Update cache
    cache = {
      data: stats,
      timestamp: now,
    };

    return NextResponse.json({
      success: true,
      data: stats,
      error: null,
    });
  } catch (error) {
    console.error("Error fetching challenge stats:", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to fetch challenge stats",
        data: null,
      },
      { status: 500 }
    );
  }
}
