import { NextRequest, NextResponse } from "next/server";
import { toggleEmailFlag } from "@/lib/microsoft-graph";

// PATCH - Toggle flag/star on email
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { flagged } = body;

    if (typeof flagged !== "boolean") {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: "flagged boolean is required",
        },
        { status: 400 }
      );
    }

    await toggleEmailFlag(id, flagged);

    return NextResponse.json({
      success: true,
      data: { flagged },
      error: null,
    });
  } catch (error) {
    console.error("Error toggling flag:", error);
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
