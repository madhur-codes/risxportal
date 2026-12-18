import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { requireAdmin } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { serializeService } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdmin(req);
    if (auth.error) return auth.error;

    const prisma = getPrisma();
    const services = await prisma.service.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      services: services.map(serializeService),
    });
  } catch (error) {
    return handleApiError(error, "Failed to fetch services.");
  }
}
