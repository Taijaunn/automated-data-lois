import { NextRequest, NextResponse } from "next/server";
import { getEmailAttachments } from "@/lib/microsoft-graph";

// GET - Get email attachments
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const attachments = await getEmailAttachments(id);

    return NextResponse.json({
      success: true,
      data: attachments,
      error: null,
    });
  } catch (error) {
    console.error("Error fetching attachments:", error);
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
