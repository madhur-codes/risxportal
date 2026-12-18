import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { createToken, setAuthCookie } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { isValidEmail, normalizeEmail } from "@/lib/validators";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const name = String(body?.name ?? "").trim();
    const email = normalizeEmail(body?.email);
    const password = String(body?.password ?? "");

    if (!name || !email || !password) {
      return NextResponse.json(
        { message: "Name, email, and password are required." },
        { status: 400 }
      );
    }

    if (name.length < 2) {
      return NextResponse.json({ message: "Enter a valid full name." }, { status: 400 });
    }

    if (!isValidEmail(email)) {
      return NextResponse.json({ message: "Enter a valid email address." }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json(
        { message: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const prisma = getPrisma();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { message: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    const token = createToken(user);
    const res = NextResponse.json(
      {
        message: "Account created.",
        token,
        user,
      },
      { status: 201 }
    );
    setAuthCookie(res, token);
    return res;
  } catch (error) {
    return handleApiError(error, "Unable to create account.");
  }
}
