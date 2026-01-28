import { NextResponse } from "next/server";
import { renameMailFolder, deleteMailFolder, getFolderEmails } from "@/lib/microsoft-graph";

// GET - Get emails from a specific folder
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "50");

    const data = await getFolderEmails(id, limit);

    return NextResponse.json({
      success: true,
      data,
      error: null,
    });
  } catch (error) {
    console.error("Error fetching folder emails:", error);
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

// PATCH - Rename a folder
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { displayName } = body;

    if (!displayName) {
      return NextResponse.json(
        {
          success: false,
          error: "New folder name is required",
        },
        { status: 400 }
      );
    }

    const success = await renameMailFolder(id, displayName);

    if (!success) {
      return NextResponse.json(
        {
          success: false,
          error: "Failed to rename folder",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      error: null,
    });
  } catch (error) {
    console.error("Error renaming folder:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

// DELETE - Delete a folder
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const success = await deleteMailFolder(id);

    if (!success) {
      return NextResponse.json(
        {
          success: false,
          error: "Failed to delete folder",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      error: null,
    });
  } catch (error) {
    console.error("Error deleting folder:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
