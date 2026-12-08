import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const products = await prisma.product.findMany({ where: { active: true }, orderBy: { createdAt: "desc" } });
    return NextResponse.json({ products });
  } catch {
    return NextResponse.json({ products: [], error: "Product catalogue is not connected yet." }, { status: 503 });
  }
}
