import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/admin";

const schema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().max(2000).optional(),
  category: z.string().trim().min(2).max(60).optional(),
  price: z.number().int().positive().optional(),
  oldPrice: z.number().int().positive().nullable().optional(),
  image: z.string().url().optional(),
  stock: z.number().int().min(0).optional(),
  active: z.boolean().optional(),
  tag: z.string().max(30).nullable().optional(),
});
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await context.params;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid product details." }, { status: 400 });
  try { return NextResponse.json({ product: await prisma.product.update({ where: { id }, data: parsed.data }) }); }
  catch { return NextResponse.json({ error: "Product not found." }, { status: 404 }); }
}
export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await context.params;
  try {
    const product = await prisma.product.update({ where: { id }, data: { active: false } });
    return NextResponse.json({ product });
  } catch { return NextResponse.json({ error: "Product not found." }, { status: 404 }); }
}
