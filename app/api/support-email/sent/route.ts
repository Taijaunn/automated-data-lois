import { NextResponse } from "next/server";
import { getSentEmails } from "@/lib/microsoft-graph";

export async function GET() {
  try {
    const data = await getSentEmails(25);

    return NextResponse.json({
      success: true,
      data,
      error: null,
    });
  } catch (error) {
    console.error("Error fetching sent emails:", error);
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
