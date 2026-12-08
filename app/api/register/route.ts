import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(72),
});

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Enter a valid name, email and password (at least 8 characters)." }, { status: 400 });
    const { name, email, password } = parsed.data;
    const normalizedEmail = email.toLowerCase();
    if (await prisma.user.findUnique({ where: { email: normalizedEmail } })) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }
    const user = await prisma.user.create({
      data: { name, email: normalizedEmail, passwordHash: await hash(password, 12), role: "CUSTOMER" },
      select: { id: true, name: true, email: true },
    });
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    // Keep the detailed cause in server logs; never expose database details to the client.
    console.error("[register] Account creation failed:", error);
    return NextResponse.json({ error: "Unable to create account right now." }, { status: 500 });
  }
}
