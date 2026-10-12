import { NextResponse } from "next/server";
function unavailable() { return NextResponse.json({ success: false, message: "Carts are stored only in your browser." }, { status: 503 }); }
export const POST = unavailable;
export const GET = unavailable;
export const DELETE = unavailable;
