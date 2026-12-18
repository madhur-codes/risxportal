import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { handleApiError, isValidId } from "@/lib/api-error";
import { requireAdmin } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { serializeService, validateFormSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: rawId } = await context.params;
    const id = isValidId(rawId);
    if (!id) {
      return NextResponse.json({ message: "Invalid service ID." }, { status: 400 });
    }

    const prisma = getPrisma();
    const service = await prisma.service.findUnique({ where: { id } });

    if (!service || !service.active) {
      return NextResponse.json({ message: "Service not found." }, { status: 404 });
    }

    return NextResponse.json({ service: serializeService(service) });
  } catch (error) {
    return handleApiError(error, "Failed to fetch service.");
  }
}

async function handleUpdate(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin(req);
    if (auth.error) return auth.error;

    const { id: rawId } = await context.params;
    const id = isValidId(rawId);
    if (!id) {
      return NextResponse.json({ message: "Invalid service ID." }, { status: 400 });
    }

    const prisma = getPrisma();
    const existing = await prisma.service.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ message: "Service not found." }, { status: 404 });
    }

    const body = await req.json().catch(() => ({}));
    const data: Prisma.ServiceUpdateInput = {};

    if (body.name !== undefined) {
      const name = typeof body.name === "string" ? body.name.trim() : "";
      if (!name) {
        return NextResponse.json({ message: "Service name cannot be empty." }, { status: 400 });
      }
      data.name = name;
    }

    if (body.description !== undefined) {
      data.description =
        typeof body.description === "string" ? body.description.trim() || null : null;
    }

    if (body.price !== undefined) {
      const price = Number(body.price);
      if (!Number.isFinite(price) || price < 0) {
        return NextResponse.json(
          { message: "Price must be a valid non-negative number." },
          { status: 400 }
        );
      }
      data.price = price;
    }

    if (body.active !== undefined) {
      data.active = Boolean(body.active);
    }

    if (body.formSchema !== undefined) {
      const schemaResult = validateFormSchema(body.formSchema);
      if (!schemaResult.valid) {
        return NextResponse.json({ message: schemaResult.message }, { status: 400 });
      }
      data.formSchema =
        schemaResult.value === null
          ? Prisma.JsonNull
          : (schemaResult.value as unknown as Prisma.InputJsonValue);
    }

    const service = await prisma.service.update({
      where: { id },
      data,
    });

    return NextResponse.json({
      success: true,
      message: "Service updated.",
      service: serializeService(service),
    });
  } catch (error) {
    return handleApiError(error, "Failed to update service.");
  }
}

export const PUT = handleUpdate;
export const PATCH = handleUpdate;

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin(req);
    if (auth.error) return auth.error;

    const { id: rawId } = await context.params;
    const id = isValidId(rawId);
    if (!id) {
      return NextResponse.json({ message: "Invalid service ID." }, { status: 400 });
    }

    const prisma = getPrisma();
    const existing = await prisma.service.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ message: "Service not found." }, { status: 404 });
    }

    const orderCount = await prisma.order.count({ where: { serviceId: id } });
    if (orderCount > 0) {
      return NextResponse.json(
        { message: "This service has existing orders. Deactivate it instead." },
        { status: 409 }
      );
    }

    await prisma.service.delete({ where: { id } });
    return NextResponse.json({ success: true, message: "Service deleted." });
  } catch (error) {
    return handleApiError(error, "Failed to delete service.");
  }
}
