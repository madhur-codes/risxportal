import { OrderStatus } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { handleApiError, isValidId } from "@/lib/api-error";
import { requireAdmin } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";

const ALLOWED_STATUSES: OrderStatus[] = ["PENDING", "PROCESSING", "COMPLETED", "CANCELLED"];

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin(req);
    if (auth.error) return auth.error;

    const { id: rawId } = await context.params;
    const orderId = isValidId(rawId);
    if (!orderId) {
      return NextResponse.json({ message: "Invalid order ID." }, { status: 400 });
    }

    const body = await req.json().catch(() => ({}));
    const status = String(body?.status ?? "") as OrderStatus;

    if (!ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json(
        {
          message:
            "Invalid status. Allowed values: PENDING, PROCESSING, COMPLETED, CANCELLED.",
        },
        { status: 400 }
      );
    }

    const prisma = getPrisma();
    const existing = await prisma.order.findUnique({ where: { id: orderId } });
    if (!existing) {
      return NextResponse.json({ message: "Order not found." }, { status: 404 });
    }

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { status },
      include: {
        user: { select: { id: true, name: true, email: true, role: true } },
        service: {
          select: { id: true, name: true, description: true, price: true, active: true },
        },
        payment: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Order status updated.",
      order: {
        ...updated,
        totalAmount: Number(updated.totalAmount),
        service: updated.service ? { ...updated.service, price: Number(updated.service.price) } : null,
        payment: updated.payment
          ? { ...updated.payment, amount: Number(updated.payment.amount) }
          : null,
      },
    });
  } catch (error) {
    return handleApiError(error, "Failed to update order status.");
  }
}
