import { NextRequest, NextResponse } from "next/server";
import { handleApiError, isValidId } from "@/lib/api-error";
import { requireAuth } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ orderId: string }> }
) {
  try {
    const auth = await requireAuth(req);
    if (auth.error) return auth.error;

    const { orderId: rawId } = await context.params;
    const orderId = isValidId(rawId);
    if (!orderId) {
      return NextResponse.json({ message: "Invalid order ID." }, { status: 400 });
    }

    const prisma = getPrisma();
    const payment = await prisma.payment.findUnique({
      where: { orderId },
      include: { order: { select: { userId: true } } },
    });

    if (
      !payment ||
      (payment.order.userId !== auth.user.userId && auth.user.role !== "ADMIN")
    ) {
      return NextResponse.json({ message: "Payment not found." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      payment: {
        id: payment.id,
        orderId: payment.orderId,
        amount: Number(payment.amount),
        status: payment.status,
        transactionId: payment.transactionId,
        provider: payment.provider,
        createdAt: payment.createdAt,
        updatedAt: payment.updatedAt,
      },
    });
  } catch (error) {
    return handleApiError(error, "Unable to fetch payment.");
  }
}
