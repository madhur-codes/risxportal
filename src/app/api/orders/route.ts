import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { requireAuth } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { getRazorpay, getRazorpayKeyId } from "@/lib/razorpay";
import type { FormField } from "@/lib/types";
import { serializeService, validateCustomerDetails } from "@/lib/validators";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req);
    if (auth.error) return auth.error;

    const body = await req.json().catch(() => ({}));
    const serviceId = Number(body?.serviceId);
    const quantity = Number(body?.quantity ?? 1);

    if (!Number.isInteger(serviceId) || serviceId < 1) {
      return NextResponse.json({ message: "Invalid service ID." }, { status: 400 });
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
      return NextResponse.json(
        { message: "Quantity must be between 1 and 100." },
        { status: 400 }
      );
    }

    const prisma = getPrisma();
    const service = await prisma.service.findUnique({ where: { id: serviceId } });

    if (!service || !service.active) {
      return NextResponse.json(
        { message: "Service not found or unavailable." },
        { status: 404 }
      );
    }

    const schema = Array.isArray(service.formSchema)
      ? (service.formSchema as unknown as FormField[])
      : null;

    const detailsResult = validateCustomerDetails(body?.customerDetails, schema);
    if (!detailsResult.valid) {
      return NextResponse.json({ message: detailsResult.message }, { status: 400 });
    }

    const totalAmount = Number(service.price) * quantity;
    const orderNumber = `RISX-${Date.now().toString().slice(-6)}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: auth.user.userId,
        serviceId,
        quantity,
        totalAmount,
        customerDetails: detailsResult.value,
      },
      include: { service: true },
    });

    await prisma.payment.create({
      data: {
        orderId: order.id,
        amount: totalAmount,
        status: "PENDING",
        provider: "RAZORPAY",
      },
    });

    let razorpayPayload: {
      orderId: string;
      amount: number;
      currency: string;
      keyId: string;
    } | null = null;

    try {
      const razorpay = getRazorpay();
      const rpOrder = await razorpay.orders.create({
        amount: Math.round(totalAmount * 100),
        currency: "INR",
        receipt: order.orderNumber,
        notes: {
          orderId: String(order.id),
          risxOrderId: String(order.id),
          orderNumber: order.orderNumber,
          serviceId: String(serviceId),
        },
      });
      razorpayPayload = {
        orderId: rpOrder.id,
        amount: Number(rpOrder.amount),
        currency: rpOrder.currency,
        keyId: getRazorpayKeyId(),
      };
    } catch (rpError) {
      console.error("Razorpay order creation failed:", rpError);
      return NextResponse.json(
        {
          message: "Order saved, but payment gateway failed to initialize. Retry from My Orders.",
          order: {
            id: order.id,
            orderNumber: order.orderNumber,
            totalAmount: Number(order.totalAmount),
            service: serializeService(order.service),
          },
          razorpay: null,
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        order: {
          id: order.id,
          orderNumber: order.orderNumber,
          totalAmount: Number(order.totalAmount),
          service: serializeService(order.service),
        },
        razorpay: razorpayPayload,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "Failed to create order.");
  }
}
