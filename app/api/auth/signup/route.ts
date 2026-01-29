import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db"; // Use Prisma now

export async function POST(req: Request) {
  try {
    const { name, email, password, number } = await req.json();

    // Check if user exists using Prisma
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { name }]
      }
    });

    if (existingUser) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashed,
        number
      }
    });

    return NextResponse.json({ success: true, userId: user.id });
  } catch (error) {
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}