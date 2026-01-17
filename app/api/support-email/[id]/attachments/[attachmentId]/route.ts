import { NextRequest, NextResponse } from "next/server";
import { getAttachment } from "@/lib/microsoft-graph";

// GET - Download specific attachment
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; attachmentId: string }> }
) {
  try {
    const { id, attachmentId } = await params;
    const attachment = await getAttachment(id, attachmentId);

    if (!attachment || !attachment.contentBytes) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: "Attachment not found",
        },
        { status: 404 }
      );
    }

    // Convert base64 to buffer
    const buffer = Buffer.from(attachment.contentBytes, "base64");

    // Return as downloadable file
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": attachment.contentType || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${attachment.name}"`,
        "Content-Length": buffer.length.toString(),
      },
    });
  } catch (error) {
    console.error("Error downloading attachment:", error);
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
