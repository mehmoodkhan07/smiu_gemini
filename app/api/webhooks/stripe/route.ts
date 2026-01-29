import { NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/db"; // Adjust path to your prisma client

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    // @ts-ignore - This ignores the version mismatch underline if the SDK is slightly out of date
    apiVersion: "2025-01-27.acacia", 
  });
export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature")!;

  try {
    const event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!);

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      await prisma.user.update({
        where: { email: session.customer_details?.email! },
        data: { isMember: true },
      });
    }
    return new NextResponse("Success", { status: 200 });
  } catch (err: any) {
    return new NextResponse("Webhook Error", { status: 400 });
  }
}