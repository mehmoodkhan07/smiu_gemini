import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";

export async function GET(req: Request) {
    try {
      const token = (await cookies()).get("token")?.value;
      
      if (token) {
        const decoded: any = verifyToken(token);
        if (decoded) {
          // Fetch the user's name from the DB
          const user = await prisma.user.findUnique({
            where: { id: decoded.id },
            select: { name: true }
          });
  
          return NextResponse.json({ 
            isMember: true, 
            userName: user?.name // Sending the name to the sidebar
          });
        }
      }
  
      const ip = req.headers.get("x-forwarded-for")?.split(',')[0] || "127.0.0.1";
      const quota = await prisma.guestQuota.findUnique({ where: { ip } });
  
      return NextResponse.json({
        isMember: false,
        count: quota?.count || 0,
        limit: 3
      });
    } catch (error) {
      return NextResponse.json({ isMember: false, count: 0, limit: 3 });
    }
  }