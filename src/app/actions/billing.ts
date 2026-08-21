"use server";

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { auth } from "../../../auth";
import pg from "pg";
import { stripe } from "@/lib/stripe";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function createCheckoutSessionAction(priceId: string) {
  const session = await auth();
  if (!session?.user?.id || (session.user.role !== "GESTOR" && session.user.role !== "SUPER_ADMIN")) {
    throw new Error("Não autorizado");
  }

  const tenant = await prisma.tenant.findUnique({
    where: { id: session.user.tenantId as string }
  });

  if (!tenant) throw new Error("Tenant não encontrado");

  let stripeCustomerId = tenant.stripeCustomerId;

  // Create Stripe customer if doesn't exist
  if (!stripeCustomerId) {
    const customer = await stripe.customers.create({
      name: tenant.name,
      metadata: {
        tenantId: tenant.id
      }
    });
    stripeCustomerId = customer.id;
    await prisma.tenant.update({
      where: { id: tenant.id },
      data: { stripeCustomerId }
    });
  }

  // Create checkout session
  const stripeSession = await stripe.checkout.sessions.create({
    customer: stripeCustomerId,
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [
      {
        price: priceId, // Stripe Price ID (e.g., price_12345)
        quantity: 1,
      },
    ],
    success_url: `${SITE_URL}/dashboard/admin/billing?success=true`,
    cancel_url: `${SITE_URL}/dashboard/admin/billing?canceled=true`,
    metadata: {
      tenantId: tenant.id
    }
  });

  return { url: stripeSession.url };
}

export async function createCustomerPortalSessionAction() {
  const session = await auth();
  if (!session?.user?.id || (session.user.role !== "GESTOR" && session.user.role !== "SUPER_ADMIN")) {
    throw new Error("Não autorizado");
  }

  const tenant = await prisma.tenant.findUnique({
    where: { id: session.user.tenantId as string }
  });

  if (!tenant || !tenant.stripeCustomerId) {
    throw new Error("Cliente Stripe não encontrado. Você precisa de uma assinatura ativa.");
  }

  const portalSession = await stripe.billingPortal.sessions.create({
    customer: tenant.stripeCustomerId,
    return_url: `${SITE_URL}/dashboard/admin/billing`,
  });

  return { url: portalSession.url };
}

export async function fetchBillingStatusAction() {
  const session = await auth();
  if (!session?.user?.id || (session.user.role !== "GESTOR" && session.user.role !== "SUPER_ADMIN")) {
    throw new Error("Não autorizado");
  }

  const tenant = await prisma.tenant.findUnique({
    where: { id: session.user.tenantId as string }
  });

  return {
    isActive: tenant?.isActive,
    planName: tenant?.planName,
    subscriptionStatus: tenant?.subscriptionStatus,
  };
}
