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
    const userId = isValidId(rawId);
    if (!userId) {
      return NextResponse.json({ message: "Invalid user ID." }, { status: 400 });
    }

    const prisma = getPrisma();
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        orders: {
          orderBy: { createdAt: "desc" },
          include: {
            service: true,
            payment: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      user: {
        ...user,
        orders: user.orders.map((order) => ({
          ...order,
          totalAmount: Number(order.totalAmount),
          service: order.service ? { ...order.service, price: Number(order.service.price) } : null,
          payment: order.payment
            ? { ...order.payment, amount: Number(order.payment.amount) }
            : null,
        })),
      },
    });
  } catch (error) {
    return handleApiError(error, "Failed to load user.");
  }
}
