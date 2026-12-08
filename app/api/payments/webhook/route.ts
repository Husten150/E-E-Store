import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature") ?? "";
  const secret = process.env.PAYSTACK_SECRET_KEY ?? "";
  if (!secret || !signature) return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  const expected = createHmac("sha512", secret).update(rawBody).digest("hex");
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  const event = JSON.parse(rawBody);
  if (event.event === "charge.success" && typeof event.data?.reference === "string") {
    const order = await prisma.order.findUnique({ where: { paymentReference: event.data.reference } });
    if (order && event.data.status === "success" && event.data.currency === "NGN" && event.data.amount === order.total * 100) {
      await prisma.order.update({ where: { id: order.id }, data: { paymentStatus: "SUCCESS", status: "PAID", paidAt: new Date() } });
    }
  }
  return NextResponse.json({ received: true });
}
