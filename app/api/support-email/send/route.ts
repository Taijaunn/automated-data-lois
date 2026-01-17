import { NextRequest, NextResponse } from "next/server";
import { sendNewEmail } from "@/lib/microsoft-graph";

// POST - Send a new email
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { to, subject, message, cc, bcc } = body;

    // Validate required fields
    if (!to || !Array.isArray(to) || to.length === 0) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: "At least one recipient is required",
        },
        { status: 400 }
      );
    }

    if (!subject || typeof subject !== "string" || subject.trim() === "") {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: "Subject is required",
        },
        { status: 400 }
      );
    }

    if (!message || typeof message !== "string" || message.trim() === "") {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: "Message body is required",
        },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    for (const email of to) {
      if (!emailRegex.test(email)) {
        return NextResponse.json(
          {
            success: false,
            data: null,
            error: `Invalid email address: ${email}`,
          },
          { status: 400 }
        );
      }
    }

    await sendNewEmail(to, subject, message, cc, bcc);

    return NextResponse.json({
      success: true,
      data: { sent: true },
      error: null,
    });
  } catch (error) {
    console.error("Error sending email:", error);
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
