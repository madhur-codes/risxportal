import jwt from "jsonwebtoken";
import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "./prisma";

export const AUTH_COOKIE_NAME = "risx_token";

export interface JwtPayload {
  userId: number;
  role: "CUSTOMER" | "ADMIN";
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is missing from environment variables.");
  }
  return secret;
}

export function createToken(user: { id: number; role: "CUSTOMER" | "ADMIN" }): string {
  return jwt.sign(
    {
      userId: user.id,
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn: "7d" }
  );
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as Partial<JwtPayload>;
    if (typeof decoded.userId !== "number" || !decoded.role) {
      return null;
    }
    return {
      userId: decoded.userId,
      role: decoded.role,
    };
  } catch {
    return null;
  }
}

export function extractToken(req: NextRequest): string | null {
  const authHeader = req.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }
  const cookieToken = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  return cookieToken || null;
}

export function setAuthCookie(res: NextResponse, token: string): void {
  res.cookies.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearAuthCookie(res: NextResponse): void {
  res.cookies.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function requireAuth(
  req: NextRequest
): Promise<{ user: JwtPayload; error?: never } | { user?: never; error: NextResponse }> {
  const token = extractToken(req);
  if (!token) {
    return {
      error: NextResponse.json({ message: "Authentication required." }, { status: 401 }),
    };
  }

  let payload: JwtPayload | null;
  try {
    payload = verifyToken(token);
  } catch {
    return {
      error: NextResponse.json({ message: "Server auth is not configured." }, { status: 500 }),
    };
  }

  if (!payload) {
    return {
      error: NextResponse.json({ message: "Invalid or expired session." }, { status: 401 }),
    };
  }

  return { user: payload };
}

export async function requireAdmin(
  req: NextRequest
): Promise<{ user: JwtPayload; error?: never } | { user?: never; error: NextResponse }> {
  const auth = await requireAuth(req);
  if (auth.error) return auth;

  const prisma = getPrisma();
  const dbUser = await prisma.user.findUnique({
    where: { id: auth.user.userId },
    select: { id: true, role: true },
  });

  if (!dbUser) {
    return {
      error: NextResponse.json({ message: "Account not found." }, { status: 401 }),
    };
  }

  if (dbUser.role !== "ADMIN") {
    return {
      error: NextResponse.json({ message: "Admin access required." }, { status: 403 }),
    };
  }

  return {
    user: {
      userId: dbUser.id,
      role: dbUser.role,
    },
  };
}
