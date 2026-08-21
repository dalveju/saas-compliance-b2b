import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("Stripe-Signature") as string;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error("STRIPE_WEBHOOK_SECRET not set.");
    return NextResponse.json({ error: "Webhook secret missing" }, { status: 400 });
  }

  let event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err: any) {
    console.error(`Webhook Error: ${err.message}`);
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "customer.subscription.updated":
      case "customer.subscription.created": {
        const subscription = event.data.object as any;
        const stripeCustomerId = subscription.customer as string;
        const stripeSubscriptionId = subscription.id as string;
        const status = subscription.status; // 'active', 'past_due', 'unpaid', 'canceled', etc.

        let isActive = true;
        // User Business Rule: Block only if past_due, unpaid, or canceled.
        if (status === "past_due" || status === "unpaid" || status === "canceled") {
          isActive = false;
        }

        await prisma.tenant.updateMany({
          where: { stripeCustomerId },
          data: {
            stripeSubscriptionId,
            subscriptionStatus: status,
            isActive
          }
        });
        break;
      }
      
      case "customer.subscription.deleted": {
        const subscription = event.data.object as any;
        const stripeCustomerId = subscription.customer as string;

        await prisma.tenant.updateMany({
          where: { stripeCustomerId },
          data: {
            subscriptionStatus: "canceled",
            isActive: false
          }
        });
        break;
      }

      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (err: any) {
    console.error(`Error processing webhook: ${err.message}`);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
