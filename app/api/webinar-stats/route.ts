import { NextRequest, NextResponse } from "next/server";
import { getWebinars, getWebinarStats } from "@/lib/webinarjam";
import { getWebinarSalesMetrics } from "@/lib/google-sheets";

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

    // If we have a schedule date, also fetch sales metrics
    let salesMetrics = null;
    if (stats.scheduleDate) {
      try {
        salesMetrics = await getWebinarSalesMetrics(stats.scheduleDate);
      } catch (salesError) {
        console.error("Error fetching sales metrics:", salesError);
        // Continue without sales metrics rather than failing entirely
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        ...stats,
        scheduleDate: stats.scheduleDate?.toISOString() || null,
        salesMetrics,
      },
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
