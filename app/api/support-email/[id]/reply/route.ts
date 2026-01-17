import { NextRequest, NextResponse } from "next/server";
import { replyToEmail } from "@/lib/microsoft-graph";

// POST - Reply to an email
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { message } = body;

    if (!message || typeof message !== "string" || message.trim() === "") {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: "Reply message is required",
        },
        { status: 400 }
      );
    }

    await replyToEmail(id, message);

    return NextResponse.json({
      success: true,
      data: { sent: true },
      error: null,
    });
  } catch (error) {
    console.error("Error sending reply:", error);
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
