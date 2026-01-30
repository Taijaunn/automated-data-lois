import { NextRequest, NextResponse } from "next/server";
import { getDMSetterStats } from "@/lib/sales-sheets";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: NextRequest) {
  try {
    // Check if environment variables are configured
    if (
      !process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL ||
      !process.env.GOOGLE_PRIVATE_KEY ||
      !process.env.GOOGLE_SALES_SHEET_ID
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Sales Google Sheet not configured. Please set GOOGLE_SALES_SHEET_ID.",
          data: null,
        },
        { status: 503 }
      );
    }

    // Parse query params for date filtering
    const searchParams = request.nextUrl.searchParams;
    const startDateStr = searchParams.get("startDate");
    const endDateStr = searchParams.get("endDate");

    let startDate: Date | undefined;
    let endDate: Date | undefined;

    if (startDateStr && endDateStr) {
      startDate = new Date(startDateStr);
      endDate = new Date(endDateStr);

      // Validate dates
      if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
        return NextResponse.json(
          {
            success: false,
            error: "Invalid date format. Use ISO 8601 format.",
            data: null,
          },
          { status: 400 }
        );
      }
    }

    const stats = await getDMSetterStats(startDate, endDate);

    // Serialize dates for JSON response
    return NextResponse.json({
      success: true,
      data: {
        ...stats,
        sales: stats.sales.map((sale) => ({
          ...sale,
          saleDate: sale.saleDate?.toISOString() || null,
        })),
      },
      error: null,
    });
  } catch (error) {
    console.error("Error fetching DM Setter stats:", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to fetch sales stats",
        data: null,
      },
      { status: 500 }
    );
  }
}
