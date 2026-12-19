import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const prisma = getPrisma();
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: "OK",
      database: "connected",
      service: "RISX Portal API",
    });
  } catch (error) {
    console.error("Health check error:", error);
    return NextResponse.json(
      {
        status: "ERROR",
        database: "disconnected",
        message: error instanceof Error ? error.message : "Database unavailable.",
      },
      { status: 503 }
    );
  }
}
