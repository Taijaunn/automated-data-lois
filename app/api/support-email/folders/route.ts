import { NextResponse } from "next/server";
import { getMailFolders, createMailFolder } from "@/lib/microsoft-graph";

// GET - List all mail folders
export async function GET() {
  try {
    const folders = await getMailFolders();

    return NextResponse.json({
      success: true,
      data: folders,
      error: null,
    });
  } catch (error) {
    console.error("Error fetching folders:", error);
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

// POST - Create a new folder
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { displayName, parentFolderId } = body;

    if (!displayName) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: "Folder name is required",
        },
        { status: 400 }
      );
    }

    const folder = await createMailFolder(displayName, parentFolderId);

    if (!folder) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: "Failed to create folder",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: folder,
      error: null,
    });
  } catch (error) {
    console.error("Error creating folder:", error);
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
