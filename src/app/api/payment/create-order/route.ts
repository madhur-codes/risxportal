import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { requireAuth } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { getRazorpay, getRazorpayKeyId } from "@/lib/razorpay";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req);
    if (auth.error) return auth.error;

    const body = await req.json().catch(() => ({}));
    const orderId = Number(body?.orderId);
    if (!Number.isInteger(orderId) || orderId < 1) {
      return NextResponse.json({ message: "Valid order ID is required." }, { status: 400 });
    }

    const prisma = getPrisma();
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { payment: true, service: true },
    });

    if (!order || (order.userId !== auth.user.userId && auth.user.role !== "ADMIN")) {
      return NextResponse.json({ message: "Order not found." }, { status: 404 });
    }

    if (order.payment?.status === "PAID") {
      return NextResponse.json(
        { message: "This order has already been paid." },
        { status: 400 }
      );
    }

    const amount = Math.round(Number(order.totalAmount) * 100);
    if (!amount || amount <= 0) {
      return NextResponse.json({ message: "Invalid order amount." }, { status: 400 });
    }

    const razorpay = getRazorpay();
    const razorpayOrder = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: order.orderNumber,
      notes: {
        orderId: String(order.id),
        orderNumber: order.orderNumber,
      },
    });

    await prisma.payment.upsert({
      where: { orderId: order.id },
      update: {
        amount: order.totalAmount,
        status: "PENDING",
        provider: "RAZORPAY",
      },
      create: {
        orderId: order.id,
        amount: order.totalAmount,
        status: "PENDING",
        provider: "RAZORPAY",
      },
    });

    return NextResponse.json({
      success: true,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: getRazorpayKeyId(),
    });
  } catch (error) {
    return handleApiError(error, "Unable to initialize payment.");
  }
}
