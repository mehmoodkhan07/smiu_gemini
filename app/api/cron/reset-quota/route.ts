import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: Request) {
  // Security Check: Ensure only authorized services can trigger this
  const authHeader = req.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  try {
    // Delete all records in the GuestQuota table
    await prisma.guestQuota.deleteMany({});
    
    return NextResponse.json({ 
      success: true, 
      message: "Guest quotas cleared successfully",
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Cron Error:", error);
    return NextResponse.json({ error: "Failed to reset quotas" }, { status: 500 });
  }
}