import { NextResponse } from "next/server";

export function handleApiError(error: unknown, fallbackMessage: string) {
  console.error(fallbackMessage, error);

  const isConfigError =
    error instanceof Error &&
    (error.message.includes("DATABASE_URL") ||
      error.message.includes("not configured") ||
      error.message.includes("JWT_SECRET"));

  const message =
    isConfigError && process.env.NODE_ENV !== "production"
      ? (error as Error).message
      : fallbackMessage;

  return NextResponse.json({ message }, { status: 500 });
}

export function isValidId(value: string): number | null {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}
