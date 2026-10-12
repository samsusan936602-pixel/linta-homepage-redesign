import { NextResponse } from "next/server";
export async function POST() { return NextResponse.json({ success: false, message: "This service is not enabled. No data has been saved and no payment has been taken." }, { status: 503 }); }
