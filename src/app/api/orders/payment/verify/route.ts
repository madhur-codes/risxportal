import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { requireAuth } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { verifyRazorpaySignature } from "@/lib/razorpay";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req);
    if (auth.error) return auth.error;

    const body = await req.json().catch(() => ({}));
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderId,
    } = body ?? {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !orderId) {
      return NextResponse.json(
        { message: "Payment verification data is incomplete." },
        { status: 400 }
      );
    }

    const prisma = getPrisma();
    const order = await prisma.order.findUnique({
      where: { id: Number(orderId) },
      include: { payment: true },
    });

    if (!order) {
      return NextResponse.json({ message: "Order not found." }, { status: 404 });
    }

    if (order.userId !== auth.user.userId && auth.user.role !== "ADMIN") {
      return NextResponse.json({ message: "You cannot verify this order." }, { status: 403 });
    }

    const matches = verifyRazorpaySignature(
      String(razorpay_order_id),
      String(razorpay_payment_id),
      String(razorpay_signature)
    );

    if (!matches) {
      if (order.payment) {
        await prisma.payment.update({
          where: { orderId: order.id },
          data: { status: "FAILED" },
        });
      }
      return NextResponse.json({ message: "Payment signature mismatch." }, { status: 400 });
    }

    await prisma.$transaction([
      prisma.payment.upsert({
        where: { orderId: order.id },
        update: {
          status: "PAID",
          transactionId: String(razorpay_payment_id),
          provider: "RAZORPAY",
        },
        create: {
          orderId: order.id,
          amount: order.totalAmount,
          status: "PAID",
          transactionId: String(razorpay_payment_id),
          provider: "RAZORPAY",
        },
      }),
      prisma.order.update({
        where: { id: order.id },
        data: { status: "PROCESSING" },
      }),
    ]);

    return NextResponse.json({
      success: true,
      message: "Payment verified.",
      orderId: order.id,
      orderNumber: order.orderNumber,
    });
  } catch (error) {
    return handleApiError(error, "Failed to verify payment.");
  }
}
