import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { createToken, setAuthCookie } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { normalizeEmail } from "@/lib/validators";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = normalizeEmail(body?.email);
    const password = String(body?.password ?? "");

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required." },
        { status: 400 }
      );
    }

    const prisma = getPrisma();
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return NextResponse.json({ message: "Invalid email or password." }, { status: 401 });
    }

    const passwordOk = await bcrypt.compare(password, user.password);
    if (!passwordOk) {
      return NextResponse.json({ message: "Invalid email or password." }, { status: 401 });
    }

    const token = createToken(user);
    const res = NextResponse.json({
      message: "Signed in.",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
    setAuthCookie(res, token);
    return res;
  } catch (error) {
    return handleApiError(error, "Unable to sign in.");
  }
}
