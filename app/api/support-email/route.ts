import { NextResponse } from "next/server";
import { getEmails, getEmailsWithDateRange } from "@/lib/microsoft-graph";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get("days") || "7");
    const limit = parseInt(searchParams.get("limit") || "100");

    // If days parameter is specified and greater than 7, use date range query
    const data = days > 7
      ? await getEmailsWithDateRange(limit, days)
      : await getEmails(Math.min(limit, 100));

    return NextResponse.json({
      success: true,
      data,
      error: null,
    });
  } catch (error) {
    console.error("Error fetching emails:", error);
    return NextResponse.json(
      {
        success: false,
        data: null,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
