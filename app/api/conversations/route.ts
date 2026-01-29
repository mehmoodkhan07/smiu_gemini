import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyToken } from "@/lib/auth";
import { cookies } from "next/headers";

export async function GET(req: Request) {
  try {
    const token = (await cookies()).get("token")?.value;

    if (!token) {
      // If no token, return empty history (for guests) instead of an error
      return NextResponse.json([]);
    }

    const decoded: any = verifyToken(token);
    const userId = decoded?.id;

    if (!userId) {
      return NextResponse.json({ error: "Invalid Session" }, { status: 401 });
    }

    // Fetch ONLY conversations belonging to this user
    const conversations = await prisma.conversation.findMany({
      where: {
        userId: userId,
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        _count: {
          select: { messages: true }
        }
      }
    });

    return NextResponse.json(conversations);
  } catch (error: any) {
    console.error("History Fetch Error:", error);
    return NextResponse.json({ error: "Failed to fetch history" }, { status: 500 });
  }
}