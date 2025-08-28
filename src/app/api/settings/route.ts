import { NextResponse } from "next/server";
import { getSetting } from "@/services/settings";

export async function GET() {
  try {
    const setting = await getSetting();
    return NextResponse.json(setting);
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 }
    );
  }
}
