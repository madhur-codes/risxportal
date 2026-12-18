import { NextRequest, NextResponse } from "next/server";
import { handleApiError, isValidId } from "@/lib/api-error";
import { requireAdmin } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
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

    const prisma = getPrisma();
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        user: { select: { id: true, name: true, email: true, role: true } },
        service: {
          select: { id: true, name: true, description: true, price: true, active: true },
        },
        payment: true,
      },
    });

    if (!order) {
      return NextResponse.json({ message: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      order: {
        ...order,
        totalAmount: Number(order.totalAmount),
        service: order.service ? { ...order.service, price: Number(order.service.price) } : null,
        payment: order.payment ? { ...order.payment, amount: Number(order.payment.amount) } : null,
      },
    });
  } catch (error) {
    return handleApiError(error, "Failed to load order.");
  }
}
