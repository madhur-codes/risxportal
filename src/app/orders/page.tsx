"use client";

import { ChevronDown, ChevronUp, CreditCard, Loader2, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AuthModal } from "@/components/AuthModal";
import { useAuth } from "@/components/AuthProvider";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/StatusBadge";
import { useToast } from "@/components/ToastProvider";
import type { OrderDTO, OrderStatus } from "@/lib/types";
import { formatDateShort, formatINR } from "@/lib/validators";

const FILTERS: Array<{ label: string; value: "ALL" | OrderStatus }> = [
  { label: "All", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "In Progress", value: "PROCESSING" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Cancelled", value: "CANCELLED" },
];

export default function OrdersPage() {
  const { user, loading: authLoading, openAuthModal } = useAuth();
  const { notify } = useToast();
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"ALL" | OrderStatus>("ALL");
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [retryingId, setRetryingId] = useState<number | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/orders/my", {
        cache: "no-store",
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Unable to load orders.");
      }
      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    loadOrders();
  }, [authLoading, user, loadOrders]);

  async function retryPayment(order: OrderDTO) {
    if (typeof window.Razorpay === "undefined") {
      notify("Razorpay checkout failed to load. Refresh the page.", "error");
      return;
    }

    setRetryingId(order.id);
    try {
      const res = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ orderId: order.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Could not start payment.");
      }

      const rp = new window.Razorpay({
        key: data.keyId,
        amount: Number(data.amount),
        currency: data.currency || "INR",
        name: "RISX Portal",
        description: order.service?.name || "Service order",
        order_id: data.razorpayOrderId,
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
        },
        theme: { color: "#3b0a6b" },
        handler: async (rpRes: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/orders/payment/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ orderId: order.id, ...rpRes }),
          });
          const verifyData = await verifyRes.json();
          if (!verifyRes.ok) {
            notify(verifyData.message || "Payment verification failed.", "error");
            return;
          }
          notify("Payment confirmed!", "success");
          await loadOrders();
        },
      });
      rp.open();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not start payment.", "error");
    } finally {
      setRetryingId(null);
    }
  }

  const visibleOrders =
    filter === "ALL" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="flex min-h-screen flex-col bg-[#f8f8fb] text-[#050505]">
      <Navbar />

      <main className="mx-auto w-full max-w-[1040px] flex-1 px-5 py-12 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-[28px] font-bold tracking-[-0.02em] text-[#050505] sm:text-[34px]">
              My Orders
            </h1>
            <p className="mt-1 text-[15px] text-[#4a4a57]">
              See your submitted details, payment status, and live order updates.
            </p>
          </div>
          {user ? (
            <button
              type="button"
              onClick={loadOrders}
              className="btn-outline inline-flex h-10 items-center gap-2 self-start rounded-[10px] px-4 text-[14px] font-medium sm:self-auto"
            >
              <RefreshCw className="h-4 w-4 text-[#3b0a6b]" strokeWidth={1.8} />
              Refresh
            </button>
          ) : null}
        </div>

        {!authLoading && !user ? (
          <div className="card-clean mt-10 rounded-[18px] p-10 text-center">
            <h2 className="text-[18px] font-semibold text-[#050505]">
              Sign in to view your orders
            </h2>
            <p className="mt-1.5 text-[14px] text-[#4a4a57]">
              Your orders and pending Razorpay payments are saved to your account.
            </p>
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="btn-brand mt-6 inline-flex h-11 items-center rounded-[10px] px-6 text-[14px] font-semibold"
            >
              Sign In
            </button>
          </div>
        ) : (
          <>
            <div className="mt-8 flex flex-wrap items-center gap-2">
              {FILTERS.map((item) => {
                const active = filter === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setFilter(item.value)}
                    className={`h-9 rounded-full px-4 text-[13px] font-medium transition-colors duration-150 ${
                      active
                        ? "bg-[#3b0a6b] text-white"
                        : "border border-[#e0ddec] bg-white text-[#4a4a57] hover:border-[#b7afc9] hover:text-[#050505]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="card-clean mt-5 overflow-hidden rounded-[16px]">
              {loading || authLoading ? (
                <div className="flex h-44 items-center justify-center gap-2 text-[14px] text-[#4a4a57]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#3b0a6b]" strokeWidth={2} />
                  Loading your orders...
                </div>
              ) : error ? (
                <div className="p-10 text-center">
                  <p className="text-[14px] font-medium text-[#b91c1c]">{error}</p>
                  <button
                    type="button"
                    onClick={loadOrders}
                    className="btn-outline mt-4 inline-flex h-10 items-center rounded-[10px] px-5 text-[14px] font-medium"
                  >
                    Try Again
                  </button>
                </div>
              ) : visibleOrders.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="text-[16px] font-semibold text-[#050505]">
                    {orders.length === 0
                      ? "You haven't placed any orders yet"
                      : "No orders in this filter"}
                  </p>
                  <p className="mt-1 text-[14px] text-[#71717f]">
                    {orders.length === 0
                      ? "Browse our services to submit your first request."
                      : "Switch back to All to view every order."}
                  </p>
                  {orders.length === 0 ? (
                    <Link
                      href="/#services"
                      className="btn-brand mt-5 inline-flex h-10 items-center rounded-[10px] px-5 text-[14px] font-semibold"
                    >
                      Browse Services
                    </Link>
                  ) : null}
                </div>
              ) : (
                <div className="divide-y divide-[#efedf6]">
                  {visibleOrders.map((order) => {
                    const expanded = expandedId === order.id;
                    const needsPayment =
                      order.status === "PENDING" && order.payment?.status !== "PAID";

                    return (
                      <div key={order.id}>
                        <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="font-mono text-[12px] font-semibold text-[#3b0a6b]">
                                {order.orderNumber}
                              </span>
                              <OrderStatusBadge status={order.status} />
                            </div>
                            <h2 className="mt-1.5 text-[16px] font-semibold text-[#050505]">
                              {order.service?.name || "Digital service"}
                            </h2>
                            <p className="mt-0.5 text-[13px] text-[#71717f]">
                              {formatDateShort(order.createdAt)} · Qty {order.quantity}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-4">
                            <div className="text-left sm:text-right">
                              <p className="font-mono text-[16px] font-bold text-[#050505] tabular-nums">
                                {formatINR(order.totalAmount)}
                              </p>
                              <div className="mt-1">
                                <PaymentStatusBadge
                                  status={order.payment?.status ?? "PENDING"}
                                />
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              {needsPayment ? (
                                <button
                                  type="button"
                                  disabled={retryingId === order.id}
                                  onClick={() => retryPayment(order)}
                                  className="btn-brand inline-flex h-9 items-center gap-1.5 rounded-[8px] px-3.5 text-[13px] font-semibold disabled:opacity-60"
                                >
                                  {retryingId === order.id ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <CreditCard className="h-3.5 w-3.5" />
                                  )}
                                  Pay Now
                                </button>
                              ) : null}

                              <button
                                type="button"
                                onClick={() => setExpandedId(expanded ? null : order.id)}
                                aria-expanded={expanded}
                                aria-label="Toggle order details"
                                className="btn-outline inline-flex h-9 w-9 items-center justify-center rounded-[8px]"
                              >
                                {expanded ? (
                                  <ChevronUp className="h-4 w-4" strokeWidth={1.8} />
                                ) : (
                                  <ChevronDown className="h-4 w-4" strokeWidth={1.8} />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>

                        {expanded ? (
                          <div className="border-t border-[#efedf6] bg-[#faf9fd] px-5 py-4">
                            <dl className="grid gap-3 sm:grid-cols-2">
                              {order.customerDetails &&
                              typeof order.customerDetails === "object"
                                ? Object.entries(order.customerDetails).map(([key, value]) => (
                                    <div key={key}>
                                      <dt className="text-[12px] font-medium text-[#71717f]">
                                        {key}
                                      </dt>
                                      <dd className="mt-0.5 break-all text-[14px] font-medium text-[#050505]">
                                        {String(value ?? "—")}
                                      </dd>
                                    </div>
                                  ))
                                : null}
                              {order.payment?.transactionId ? (
                                <div>
                                  <dt className="text-[12px] font-medium text-[#71717f]">
                                    Transaction ID
                                  </dt>
                                  <dd className="mt-0.5 font-mono text-[13px] text-[#050505]">
                                    {order.payment.transactionId}
                                  </dd>
                                </div>
                              ) : null}
                            </dl>
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </main>

      <Footer />
      <AuthModal />
    </div>
  );
}
