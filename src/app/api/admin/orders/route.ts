import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { requireAdmin } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdmin(req);
    if (auth.error) return auth.error;

    const prisma = getPrisma();
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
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
      orders: orders.map((order) => ({
        ...order,
        totalAmount: Number(order.totalAmount),
        service: order.service ? { ...order.service, price: Number(order.service.price) } : null,
        payment: order.payment ? { ...order.payment, amount: Number(order.payment.amount) } : null,
      })),
    });
  } catch (error) {
    return handleApiError(error, "Failed to load orders.");
  }
}
