import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature") ?? "";
  const secret = process.env.PAYSTACK_SECRET_KEY ?? "";
  if (!secret || !signature) return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  const expected = createHmac("sha512", secret).update(rawBody).digest("hex");
  const received = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (received.length !== expectedBuffer.length || !timingSafeEqual(received, expectedBuffer)) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  let event: any;
  try { event = JSON.parse(rawBody); }
  catch { return NextResponse.json({ error: "Invalid event payload." }, { status: 400 }); }

  const reference = event.data?.reference;
  if (typeof reference !== "string") return NextResponse.json({ received: true });
  const order = await prisma.order.findUnique({ where: { paymentReference: reference } });
  if (!order || event.data?.currency !== "NGN" || event.data?.amount !== order.total * 100) {
    return NextResponse.json({ received: true });
  }

  if (event.event === "charge.success" && event.data?.status === "success") {
    await prisma.order.updateMany({
      where: { id: order.id, paymentStatus: "PENDING" },
      data: { paymentStatus: "SUCCESS", status: "PAID", paidAt: new Date() },
    });
  }

  if (event.event === "charge.failed" && order.paymentStatus === "PENDING") {
    await prisma.$transaction(async tx => {
      const changed = await tx.order.updateMany({
        where: { id: order.id, paymentStatus: "PENDING" },
        data: { paymentStatus: "FAILED", status: "FAILED" },
      });
      if (changed.count === 1) {
        const items = await tx.orderItem.findMany({ where: { orderId: order.id } });
        for (const item of items) {
          await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
        }
      }
    });
  }
  return NextResponse.json({ received: true });
}
