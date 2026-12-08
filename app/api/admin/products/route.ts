import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/admin";

const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().max(2000).optional().default(""),
  category: z.string().trim().min(2).max(60),
  price: z.number().int().positive(),
  oldPrice: z.number().int().positive().optional().nullable(),
  image: z.string().url(),
  stock: z.number().int().min(0),
  tag: z.string().max(30).optional().nullable(),
});

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ products });
}
export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = productSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Please check all product fields." }, { status: 400 });
  const data = parsed.data;
  const slug = data.name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + randomUUID().slice(0, 6);
  const product = await prisma.product.create({ data: { ...data, slug } });
  return NextResponse.json({ product }, { status: 201 });
}
