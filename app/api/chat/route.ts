import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyToken } from "@/lib/auth";
import { cookies } from "next/headers";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: Request) {
  try {
    const { messages, conversationId } = await req.json();
    const userContent = messages[messages.length - 1].content;
    
    // 1. Identify User (Member vs Guest)
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    const ip = req.headers.get("x-forwarded-for") || "127.0.0.1";
    let userId: string | null = null;

    if (token) {
      try {
        const decoded: any = verifyToken(token);
        userId = decoded?.id;
      } catch (e) {
        console.error("Token verification failed");
      }
    }

    // 2. Guest Quota Check
    if (!userId) {
      const quota = await prisma.guestQuota.findUnique({ where: { ip } });
      if (quota && quota.count >= 3) {
        return NextResponse.json(
          { error: "Guest limit reached. Please sign up to continue." }, 
          { status: 403 }
        );
      }
      // Increment Guest Usage
      await prisma.guestQuota.upsert({
        where: { ip },
        update: { count: { increment: 1 } },
        create: { ip, count: 1 },
      });
    }

    // 3. Get AI Response from Google Gemini
    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });
    
    // Format history for Gemini (roles must be 'user' and 'model')
    const history = messages.slice(0, -1).map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const chat = model.startChat({ history });
    const result = await chat.sendMessage(userContent);
    const aiReply = result.response.text();

    // 4. Handle Title Generation (Members Only)
    let chatTitle = "";
    if (userId && !conversationId) {
      try {
        const titleResult = await model.generateContent(
          `Summarize this into a 3-word title with no punctuation: ${userContent}`
        );
        chatTitle = titleResult.response.text().replace(/"/g, "").trim();
      } catch (e) {
        chatTitle = userContent.substring(0, 30);
      }
    }

    // 5. Database Updates (Logged-in Users Only)
    if (userId) {
      const dbResult = await prisma.$transaction(async (tx) => {
        let conv;
        
        if (conversationId) {
          conv = await tx.conversation.findFirst({
            where: { id: conversationId, userId }
          });
          if (!conv) throw new Error("Conversation not found");
        } else {
          conv = await tx.conversation.create({
            data: {
              title: chatTitle || "New Chat",
              userId: userId,
            },
          });
        }

        // Save Messages using the new schema structure
        await tx.message.createMany({
          data: [
            { 
              conversationId: conv.id, 
              role: "user", 
              content: userContent,
              userId: userId 
            },
            { 
              conversationId: conv.id, 
              role: "assistant", // Your schema uses "assistant", Gemini uses "model" - mapping it here
              content: aiReply,
              userId: userId
            },
          ],
        });

        return conv;
      });

      return NextResponse.json({ reply: aiReply, conversationId: dbResult.id });
    }

    // 6. Return response for Guests
    return NextResponse.json({ reply: aiReply });

  } catch (err: any) {
    console.error("Chat Error:", err);
    return NextResponse.json({ error: "AI Engine Error" }, { status: 500 });
  }
}