import { NextResponse } from "next/server";
import { getRecentContacts } from "@/lib/microsoft-graph";

// GET - Get recent contacts for autocomplete
export async function GET() {
  try {
    const contacts = await getRecentContacts();

    return NextResponse.json({
      success: true,
      data: contacts,
      error: null,
    });
  } catch (error) {
    console.error("Error fetching contacts:", error);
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
