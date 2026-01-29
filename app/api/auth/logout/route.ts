import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ success: true });

  // Clear everything
  response.cookies.set("token", "", { maxAge: 0 });
  response.cookies.set("guest_access", "", { maxAge: 0 });

  return response;
}