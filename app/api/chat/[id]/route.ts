import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyToken } from "@/lib/auth";
import { cookies } from "next/headers";

// GET: Fetch a specific chat and its messages (Private to owner)
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const token = (await cookies()).get("token")?.value;

    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded: any = verifyToken(token);
    const userId = decoded?.id;

    const chat = await prisma.conversation.findUnique({
      where: { id: id },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    // SECURITY: If chat doesn't exist OR belongs to someone else, block access
    if (!chat || chat.userId !== userId) {
      return NextResponse.json({ error: "Chat not found or access denied" }, { status: 404 });
    }

    return NextResponse.json(chat);
  } catch (error: any) {
    console.error("Fetch Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// DELETE: Remove a chat and all associated messages (Owner only)
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const token = (await cookies()).get("token")?.value;

    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded: any = verifyToken(token);
    const userId = decoded?.id;

    // Verify ownership before deleting
    const chat = await prisma.conversation.findUnique({
      where: { id: id },
    });

    if (!chat || chat.userId !== userId) {
      return NextResponse.json({ error: "Unauthorized deletion attempt" }, { status: 403 });
    }

    // Use a transaction to ensure both deletions succeed
    await prisma.$transaction([
      prisma.message.deleteMany({ where: { conversationId: id } }),
      prisma.conversation.delete({ where: { id: id } }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Delete Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}