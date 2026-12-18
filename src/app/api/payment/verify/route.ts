import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { requireAuth } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { getRazorpay, verifyRazorpaySignature } from "@/lib/razorpay";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req);
    if (auth.error) return auth.error;

    const body = await req.json().catch(() => ({}));
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body ?? {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { message: "Missing payment verification details." },
        { status: 400 }
      );
    }

    const matches = verifyRazorpaySignature(
      String(razorpay_order_id),
      String(razorpay_payment_id),
      String(razorpay_signature)
    );

    if (!matches) {
      return NextResponse.json({ message: "Invalid payment signature." }, { status: 400 });
    }

    const razorpay = getRazorpay();
    const rpOrder = await razorpay.orders.fetch(String(razorpay_order_id));
    const orderId = Number(rpOrder.notes?.orderId || rpOrder.notes?.risxOrderId);

    if (!Number.isInteger(orderId) || orderId < 1) {
      return NextResponse.json({ message: "Unable to identify order." }, { status: 400 });
    }

    const prisma = getPrisma();
    const order = await prisma.order.findUnique({ where: { id: orderId } });

    if (!order || (order.userId !== auth.user.userId && auth.user.role !== "ADMIN")) {
      return NextResponse.json({ message: "Order not found." }, { status: 404 });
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

    return NextResponse.json({ success: true, message: "Payment verified." });
  } catch (error) {
    return handleApiError(error, "Payment verification failed.");
  }
}
