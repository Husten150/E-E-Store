import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const reference = typeof body.reference === "string" ? body.reference : "";
  if (!reference) return NextResponse.json({ error: "Payment reference is required." }, { status: 400 });
  const order = await prisma.order.findFirst({ where: { paymentReference: reference, userId: session.user.id } });
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (order.paymentStatus === "SUCCESS") return NextResponse.json({ success: true, orderNumber: order.orderNumber });
  const response = await fetch("https://api.paystack.co/transaction/verify/" + encodeURIComponent(reference), {
    headers: { Authorization: "Bearer " + process.env.PAYSTACK_SECRET_KEY }, cache: "no-store",
  });
  const payload = await response.json();
  const payment = payload.data;
  if (response.ok && payload.status && payment?.status === "failed" && payment?.currency === "NGN" && payment?.amount === order.total * 100 && payment?.reference === reference) {
    await prisma.$transaction(async tx => {
      const changed = await tx.order.updateMany({ where: { id: order.id, paymentStatus: "PENDING" }, data: { paymentStatus: "FAILED", status: "FAILED" } });
      if (changed.count === 1) {
        const items = await tx.orderItem.findMany({ where: { orderId: order.id } });
        for (const item of items) await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
      }
    });
    return NextResponse.json({ error: "The payment was declined. Your order has been marked as failed." }, { status: 402 });
  }
  if (!response.ok || !payload.status || payment?.status !== "success" || payment?.currency !== "NGN" || payment?.amount !== order.total * 100 || payment?.reference !== reference) {
    return NextResponse.json({ error: "Payment has not been confirmed. If you were charged, contact support with your order number." }, { status: 402 });
  }
  await prisma.order.update({ where: { id: order.id }, data: { paymentStatus: "SUCCESS", status: "PAID", paidAt: new Date() } });
  return NextResponse.json({ success: true, orderNumber: order.orderNumber });
}
