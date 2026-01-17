import { NextRequest, NextResponse } from "next/server";
import { getWebinars, getWebinarStats } from "@/lib/webinarjam";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: NextRequest) {
  try {
    // Check if environment variable is configured
    if (!process.env.WEBINARJAM_API_KEY) {
      return NextResponse.json(
        {
          success: false,
          error: "WebinarJam not configured. Please set WEBINARJAM_API_KEY.",
          data: null,
        },
        { status: 503 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const webinarId = searchParams.get("webinarId");

    // If no webinarId, return list of webinars
    if (!webinarId) {
      const webinars = await getWebinars();
      return NextResponse.json({
        success: true,
        data: { webinars },
        error: null,
      });
    }

    // If webinarId provided, return stats for that webinar
    const stats = await getWebinarStats(webinarId);
    return NextResponse.json({
      success: true,
      data: stats,
      error: null,
    });
  } catch (error) {
    console.error("Error fetching webinar stats:", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to fetch webinar stats",
        data: null,
      },
      { status: 500 }
    );
  }
}
