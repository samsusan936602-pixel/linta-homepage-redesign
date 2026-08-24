import { NextRequest, NextResponse } from "next/server";

// POST /api/auth/register — Register endpoint (backend interface ready)
export async function POST(request: NextRequest) {
  await request.json();
  // Backend interface: accepts { name, email, password }
  // Returns { success, token, user }
  return NextResponse.json({ success: false, message: "Auth API ready for backend integration" });
}
