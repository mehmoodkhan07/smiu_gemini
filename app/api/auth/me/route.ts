import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyToken } from "@/lib/auth";
import { cookies } from "next/headers";

export async function GET() {
  const token = (await cookies()).get("token")?.value;
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const decoded: any = verifyToken(token);
  const user = await prisma.user.findUnique({
    where: { id: decoded.id },
    include: { _count: { select: { conversations: true } } }
  });

  return NextResponse.json(user);
}