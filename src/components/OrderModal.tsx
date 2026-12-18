"use client";

import { Loader2, Minus, Plus, ShieldCheck, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { FormField, ServiceDTO } from "@/lib/types";
import {
  DEFAULT_ORDER_FIELDS,
  formatINR,
  getFieldOptionValue,
} from "@/lib/validators";
import { useAuth } from "./AuthProvider";
import { useToast } from "./ToastProvider";

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayConstructor {
  new (options: Record<string, unknown>): {
    open: () => void;
    on: (
      event: string,
      handler: (res: { error?: { description?: string } }) => void
    ) => void;
  };
}

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

interface OrderModalProps {
  service: ServiceDTO | null;
  onClose: () => void;
}

export function OrderModal({ service, onClose }: OrderModalProps) {
  const router = useRouter();
  const { user, openAuthModal } = useAuth();
  const { notify } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [values, setValues] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fields: FormField[] = useMemo(() => {
    if (!service) return [];
    return service.formSchema && service.formSchema.length > 0
      ? service.formSchema
      : DEFAULT_ORDER_FIELDS;
  }, [service]);

  useEffect(() => {
    if (!service) return;
    setQuantity(1);
    setError(null);
    const initial: Record<string, string> = {};
    for (const field of fields) {
      if (field.name === "name" && user?.name) {
        initial[field.name] = user.name;
      } else if (field.name === "email" && user?.email) {
        initial[field.name] = user.email;
      } else {
        initial[field.name] = "";
      }
    }
    setValues(initial);
  }, [service, fields, user]);

  useEffect(() => {
    if (!service) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [service, onClose]);

  if (!service) return null;

  const total = Number(service.price) * quantity;

  function setFieldValue(name: string, val: string) {
    setValues((prev) => ({ ...prev, [name]: val }));
  }

  async function verifyPayment(orderId: number, rpRes: RazorpayResponse) {
    try {
      const verifyRes = await fetch("/api/orders/payment/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          orderId,
          razorpay_order_id: rpRes.razorpay_order_id,
          razorpay_payment_id: rpRes.razorpay_payment_id,
          razorpay_signature: rpRes.razorpay_signature,
        }),
      });
      const verifyData = await verifyRes.json();
      if (!verifyRes.ok) {
        throw new Error(verifyData.message || "Payment verification failed.");
      }
      notify("Payment confirmed! Order is now in progress.", "success");
      onClose();
      router.push("/orders");
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Could not verify payment.",
        "error"
      );
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!service) return;
    if (!user) {
      onClose();
      openAuthModal("login");
      notify("Please sign in to place an order.", "info");
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          serviceId: service.id,
          quantity,
          customerDetails: values,
        }),
      });
      const data = await res.json();

      if (res.status === 401) {
        onClose();
        openAuthModal("login");
        notify("Your session expired. Please sign in again.", "error");
        return;
      }

      if (!res.ok) {
        if (data.order) {
          notify(data.message || "Order saved. Finish payment in My Orders.", "info");
          onClose();
          router.push("/orders");
          return;
        }
        setError(data.message || "Unable to create order.");
        return;
      }

      if (!data.razorpay?.orderId || !data.razorpay?.keyId) {
        notify("Order created. Complete payment in My Orders.", "info");
        onClose();
        router.push("/orders");
        return;
      }

      if (typeof window.Razorpay === "undefined") {
        notify("Order saved. Open My Orders to finish payment.", "error");
        onClose();
        router.push("/orders");
        return;
      }

      const rp = new window.Razorpay({
        key: data.razorpay.keyId,
        amount: Number(data.razorpay.amount),
        currency: data.razorpay.currency || "INR",
        name: "RISX GTI",
        description: service.name,
        order_id: data.razorpay.orderId,
        prefill: {
          name: values.name || user.name,
          email: values.email || user.email,
          contact: values.mobile || values.phone || "",
        },
        theme: { color: "#3b0a6b" },
        handler: (response: RazorpayResponse) => {
          void verifyPayment(data.order.id, response);
        },
        modal: {
          ondismiss: () => {
            notify("Payment closed. Your order is saved as Pending.", "info");
            onClose();
            router.push("/orders");
          },
        },
      });

      rp.on("payment.failed", (failure) => {
        notify(failure.error?.description || "Payment failed.", "error");
      });

      rp.open();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050505]/50 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-modal-title"
        className="sheet-in relative max-h-[90vh] w-full max-w-[520px] overflow-y-auto rounded-[18px] border border-[#e6e4ef] bg-white p-6 shadow-[0_24px_60px_rgba(5,5,5,0.18)] sm:p-7"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-[8px] text-[#71717f] hover:bg-[#f2f0f7] hover:text-[#050505]"
        >
          <X className="h-4 w-4" strokeWidth={1.8} />
        </button>

        <div className="pr-8">
          <p className="text-[12px] font-semibold text-[#3b0a6b]">Place Order</p>
          <h2
            id="order-modal-title"
            className="mt-1 text-[22px] font-bold tracking-[-0.02em] text-[#050505]"
          >
            {service.name}
          </h2>
          {service.description ? (
            <p className="mt-1 text-[14px] leading-5 text-[#4a4a57]">
              {service.description}
            </p>
          ) : null}
        </div>

        <div className="mt-5 flex items-center justify-between rounded-[12px] border border-[#e6e4ef] bg-[#f8f8fb] px-4 py-3">
          <span className="text-[13px] font-medium text-[#4a4a57]">Price per order</span>
          <span className="font-mono text-[16px] font-bold text-[#050505] tabular-nums">
            {formatINR(service.price)}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {fields.map((field) => {
            const inputId = `order-field-${field.name}`;
            const val = values[field.name] ?? "";
            const baseInput =
              "w-full rounded-[10px] border border-[#dad6e6] bg-[#f8f8fb] px-3.5 text-[14px] text-[#050505] placeholder:text-[#71717f] focus:border-[#3b0a6b] focus:bg-white";

            return (
              <div key={field.name}>
                <label
                  htmlFor={inputId}
                  className="mb-1.5 flex items-center justify-between text-[13px] font-medium text-[#050505]"
                >
                  <span>{field.label}</span>
                  {!field.required ? (
                    <span className="text-[12px] font-normal text-[#71717f]">Optional</span>
                  ) : null}
                </label>

                {field.type === "textarea" ? (
                  <textarea
                    id={inputId}
                    rows={3}
                    required={field.required}
                    value={val}
                    placeholder={field.placeholder || ""}
                    onChange={(e) => setFieldValue(field.name, e.target.value)}
                    className={`${baseInput} py-2.5`}
                  />
                ) : field.type === "select" ? (
                  <select
                    id={inputId}
                    required={field.required}
                    value={val}
                    onChange={(e) => setFieldValue(field.name, e.target.value)}
                    className={`${baseInput} h-11`}
                  >
                    <option value="">Select an option</option>
                    {(field.options ?? []).map((opt, idx) => {
                      const { label, value } = getFieldOptionValue(opt);
                      return (
                        <option key={`${value}-${idx}`} value={value}>
                          {label}
                        </option>
                      );
                    })}
                  </select>
                ) : (
                  <input
                    id={inputId}
                    type={field.type}
                    required={field.required}
                    value={val}
                    min={field.min}
                    max={field.max}
                    step={field.step}
                    placeholder={field.placeholder || ""}
                    onChange={(e) => setFieldValue(field.name, e.target.value)}
                    className={`${baseInput} h-11`}
                  />
                )}
              </div>
            );
          })}

          <div className="flex items-center justify-between rounded-[12px] border border-[#e6e4ef] bg-[#f8f8fb] px-4 py-3">
            <span className="text-[13px] font-medium text-[#4a4a57]">Quantity</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#dad6e6] bg-white text-[#050505] hover:bg-[#f2f0f7]"
              >
                <Minus className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
              <span className="w-8 text-center font-mono text-[15px] font-semibold text-[#050505] tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#dad6e6] bg-white text-[#050505] hover:bg-[#f2f0f7]"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#e6e4ef] pt-4">
            <span className="text-[15px] font-medium text-[#4a4a57]">Total amount</span>
            <span className="font-mono text-[22px] font-bold text-[#050505] tabular-nums">
              {formatINR(total)}
            </span>
          </div>

          {error ? (
            <p className="rounded-[10px] border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-[13px] font-medium text-[#b91c1c]">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="btn-brand inline-flex h-12 w-full items-center justify-center gap-2 rounded-[10px] text-[15px] font-semibold disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                Opening Razorpay...
              </>
            ) : (
              "Continue to Payment"
            )}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[12px] text-[#71717f]">
            <ShieldCheck className="h-4 w-4 text-[#16a34a]" strokeWidth={1.8} />
            100% secure payment via Razorpay
          </p>
        </form>
      </div>
    </div>
  );
}
