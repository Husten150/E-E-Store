import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  items: z.array(z.object({ productId: z.string(), quantity: z.number().int().min(1).max(20) })).min(1).max(30),
  recipientName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(25),
  address: z.string().trim().min(5).max(250),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  notes: z.string().max(500).optional(),
});
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || !session.user.email) return NextResponse.json({ error: "Please sign in before checkout." }, { status: 401 });
  if (!process.env.PAYSTACK_SECRET_KEY) return NextResponse.json({ error: "Payments are not configured yet. Add PAYSTACK_SECRET_KEY to the deployment environment." }, { status: 503 });
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Please provide valid delivery details and cart items." }, { status: 400 });
  const { items, ...shipping } = parsed.data;
  try {
    const quantityById = new Map<string, number>();
    for (const item of items) quantityById.set(item.productId, (quantityById.get(item.productId) ?? 0) + item.quantity);
    const ids = [...quantityById.keys()];
    const products = await prisma.product.findMany({ where: { id: { in: ids }, active: true } });
    if (products.length !== ids.length) return NextResponse.json({ error: "One or more products are no longer available." }, { status: 409 });
    for (const product of products) if (product.stock < (quantityById.get(product.id) ?? 0)) {
      return NextResponse.json({ error: product.name + " does not have enough stock." }, { status: 409 });
    }
    const subtotal = products.reduce((sum, product) => sum + product.price * (quantityById.get(product.id) ?? 0), 0);
    const deliveryFee = 2500;
    const reference = "EEKS-" + randomUUID().replace(/-/g, "").slice(0, 20);
    const order = await prisma.$transaction(async tx => {
      for (const product of products) {
        const quantity = quantityById.get(product.id) ?? 0;
        const changed = await tx.product.updateMany({ where: { id: product.id, active: true, stock: { gte: quantity } }, data: { stock: { decrement: quantity } } });
        if (changed.count !== 1) throw new Error("STOCK_CHANGED");
      }
      return tx.order.create({
        data: {
          orderNumber: "EE-" + Date.now().toString().slice(-8) + "-" + randomUUID().slice(0, 4).toUpperCase(),
          userId: session.user.id, paymentReference: reference, subtotal, deliveryFee, total: subtotal + deliveryFee,
          recipientName: shipping.recipientName, phone: shipping.phone, address: shipping.address, city: shipping.city, state: shipping.state, notes: shipping.notes,
          items: { create: products.map(product => ({ productId: product.id, productName: product.name, productImage: product.image, unitPrice: product.price, quantity: quantityById.get(product.id) ?? 0, lineTotal: product.price * (quantityById.get(product.id) ?? 0) })) },
        },
      });
    });
    const origin = new URL(request.url).origin;
    const response = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: "Bearer " + process.env.PAYSTACK_SECRET_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ email: session.user.email, amount: order.total * 100, currency: "NGN", reference, callback_url: origin + "/payment/callback", metadata: { orderId: order.id, orderNumber: order.orderNumber } }),
      cache: "no-store",
    });
    const payload = await response.json();
    if (!response.ok || !payload.status || !payload.data?.authorization_url) {
      await prisma.$transaction([
        prisma.order.update({ where: { id: order.id }, data: { status: "FAILED", paymentStatus: "FAILED" } }),
        ...products.map(product => prisma.product.update({ where: { id: product.id }, data: { stock: { increment: quantityById.get(product.id) ?? 0 } } })),
      ]);
      return NextResponse.json({ error: payload.message ?? "Could not start payment." }, { status: 502 });
    }
    return NextResponse.json({ authorizationUrl: payload.data.authorization_url, reference, orderNumber: order.orderNumber });
  } catch (error) {
    const message = error instanceof Error && error.message === "STOCK_CHANGED" ? "Stock changed while placing your order. Please try again." : "Unable to create your order. Please try again.";
    return NextResponse.json({ error: message }, { status: 409 });
  }
}
