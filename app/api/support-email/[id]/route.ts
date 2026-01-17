import { NextRequest, NextResponse } from "next/server";
import { getEmail, markAsRead, markAsUnread } from "@/lib/microsoft-graph";

// GET - Fetch single email with full body
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const email = await getEmail(id);

    return NextResponse.json({
      success: true,
      data: email,
      error: null,
    });
  } catch (error) {
    console.error("Error fetching email:", error);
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

// PATCH - Mark email as read/unread
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { isRead } = body;

    if (isRead) {
      await markAsRead(id);
    } else {
      await markAsUnread(id);
    }

    return NextResponse.json({
      success: true,
      data: { isRead },
      error: null,
    });
  } catch (error) {
    console.error("Error updating email:", error);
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
