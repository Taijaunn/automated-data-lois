import { NextResponse } from "next/server";
import {
  bulkMarkAsRead,
  bulkDeleteEmails,
  bulkToggleFlag,
  moveEmailsToFolder,
} from "@/lib/microsoft-graph";

// POST - Perform bulk operations on emails
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, messageIds, ...options } = body;

    if (!action || !messageIds || !Array.isArray(messageIds) || messageIds.length === 0) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: "Action and messageIds are required",
        },
        { status: 400 }
      );
    }

    let result: { success: string[]; failed: string[] };

    switch (action) {
      case "markRead":
        result = await bulkMarkAsRead(messageIds, true);
        break;

      case "markUnread":
        result = await bulkMarkAsRead(messageIds, false);
        break;

      case "delete":
        result = await bulkDeleteEmails(messageIds);
        break;

      case "star":
        result = await bulkToggleFlag(messageIds, true);
        break;

      case "unstar":
        result = await bulkToggleFlag(messageIds, false);
        break;

      case "move":
        if (!options.destinationFolderId) {
          return NextResponse.json(
            {
              success: false,
              data: null,
              error: "destinationFolderId is required for move action",
            },
            { status: 400 }
          );
        }
        result = await moveEmailsToFolder(messageIds, options.destinationFolderId);
        break;

      default:
        return NextResponse.json(
          {
            success: false,
            data: null,
            error: `Unknown action: ${action}`,
          },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      data: result,
      error: null,
    });
  } catch (error) {
    console.error("Error performing bulk operation:", error);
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
