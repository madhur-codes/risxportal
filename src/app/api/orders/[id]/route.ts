import { NextRequest, NextResponse } from "next/server";
import { handleApiError, isValidId } from "@/lib/api-error";
import { requireAuth } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth(req);
    if (auth.error) return auth.error;

    const { id: rawId } = await context.params;
    const id = isValidId(rawId);
    if (!id) {
      return NextResponse.json({ message: "Invalid order ID." }, { status: 400 });
    }

    const prisma = getPrisma();
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        service: true,
        payment: true,
      },
    });

    if (!order || (order.userId !== auth.user.userId && auth.user.role !== "ADMIN")) {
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
    return handleApiError(error, "Failed to fetch order.");
  }
}
