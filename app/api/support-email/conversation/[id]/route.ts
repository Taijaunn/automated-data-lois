import { NextResponse } from "next/server";
import { getConversationThread } from "@/lib/microsoft-graph";

// GET - Get all messages in a conversation thread
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const messages = await getConversationThread(id);

    return NextResponse.json({
      success: true,
      data: messages,
      error: null,
    });
  } catch (error) {
    console.error("Error fetching conversation thread:", error);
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
