import { NextResponse } from "next/server";
import { getEmails } from "@/lib/microsoft-graph";

export async function GET() {
  try {
    const data = await getEmails(25);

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
