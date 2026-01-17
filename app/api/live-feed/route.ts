import { NextResponse } from "next/server";
import { getSlackMessages } from "@/lib/slack";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    // Check if environment variables are configured
    if (!process.env.SLACK_TOKEN || !process.env.SLACK_CHANNEL_ID) {
      return NextResponse.json(
        {
          success: false,
          error: "Slack not configured. Please set SLACK_TOKEN and SLACK_CHANNEL_ID.",
          data: null,
        },
        { status: 503 }
      );
    }

    const messages = await getSlackMessages(15);

    return NextResponse.json({
      success: true,
      data: { messages },
      error: null,
    });
  } catch (error) {
    console.error("Error fetching live feed:", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to fetch live feed",
        data: null,
      },
      { status: 500 }
    );
  }
}
