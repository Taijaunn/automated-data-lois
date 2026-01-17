import { NextResponse } from "next/server";
import { getChallengeStats } from "@/lib/google-sheets";

export const dynamic = "force-dynamic";
export const revalidate = 0;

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

    const stats = await getChallengeStats();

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
