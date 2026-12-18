import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { requireAdmin } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { serializeService, validateFormSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { message: "Service catalog is awaiting database configuration.", configured: false },
      { status: 503 }
    );
  }

  try {
    const prisma = getPrisma();
    const services = await prisma.service.findMany({
      where: { active: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      services: services.map(serializeService),
    });
  } catch (error) {
    return handleApiError(error, "Failed to load services.");
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdmin(req);
    if (auth.error) return auth.error;

    const body = await req.json().catch(() => ({}));
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const description =
      typeof body?.description === "string" ? body.description.trim() || null : null;
    const price = Number(body?.price);

    if (!name) {
      return NextResponse.json({ message: "Service name is required." }, { status: 400 });
    }

    if (body?.price === undefined || body?.price === null || !Number.isFinite(price) || price < 0) {
      return NextResponse.json(
        { message: "Price must be a valid non-negative number." },
        { status: 400 }
      );
    }

    const schemaResult = validateFormSchema(body?.formSchema);
    if (!schemaResult.valid) {
      return NextResponse.json({ message: schemaResult.message }, { status: 400 });
    }

    const prisma = getPrisma();
    const service = await prisma.service.create({
      data: {
        name,
        description,
        price,
        active: body?.active !== undefined ? Boolean(body.active) : true,
        formSchema:
          schemaResult.value === null
            ? Prisma.JsonNull
            : (schemaResult.value as unknown as Prisma.InputJsonValue),
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Service created.",
        service: serializeService(service),
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "Failed to create service.");
  }
}
