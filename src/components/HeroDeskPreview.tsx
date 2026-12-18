"use client";

import { Check, CheckCircle2, MessageCircle, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { formatINR } from "@/lib/validators";

const EXAMPLES = {
  recovery: {
    orderId: "RISX-2041",
    service: "Account recovery review",
    price: 2499,
    handle: "@kabir.frames",
    statusLabel: "In Progress",
    paymentLabel: "Paid via Razorpay",
    step: 3,
    note: "Our team is reviewing your submitted details.",
  },
  audit: {
    orderId: "RISX-2038",
    service: "Creator profile audit",
    price: 999,
    handle: "@mehak.studio",
    statusLabel: "Completed",
    paymentLabel: "Paid via Razorpay",
    step: 4,
    note: "Your completed review has been delivered.",
  },
} as const;

const STAGES = ["Ordered", "Paid", "Working", "Done"];

export function HeroDeskPreview() {
  const [selected, setSelected] = useState<"recovery" | "audit">("recovery");
  const item = EXAMPLES[selected];

  return (
    <div className="fade-up-2 mx-auto w-full max-w-[460px] lg:ml-auto lg:mr-0">
      <div className="card-clean overflow-hidden rounded-[20px]">
        {/* Friendly Card Header */}
        <div className="flex items-center justify-between border-b border-[#efedf6] bg-[#faf9fd] px-5 py-3.5">
          <span className="text-[13px] font-semibold text-[#050505]">
            How your order looks
          </span>
          <div className="flex items-center rounded-[8px] border border-[#e5e3ee] bg-white p-0.5">
            {(["recovery", "audit"] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setSelected(key)}
                className={`rounded-[6px] px-2.5 py-1 text-[12px] font-medium transition-colors duration-150 ${
                  selected === key
                    ? "bg-[#3b0a6b] text-white"
                    : "text-[#4a4a57] hover:text-[#050505]"
                }`}
              >
                {key === "recovery" ? "Recovery" : "Audit"}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[12px] font-medium text-[#3b0a6b]">
                {item.orderId}
              </p>
              <h3 className="mt-1 text-[18px] font-semibold text-[#050505]">
                {item.service}
              </h3>
              <p className="mt-0.5 text-[13px] text-[#71717f]">
                Account: <span className="font-medium text-[#4a4a57]">{item.handle}</span>
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono text-[20px] font-semibold text-[#050505] tabular-nums">
                {formatINR(item.price)}
              </p>
              <span
                className={`mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  item.step === 4
                    ? "bg-[#ecfdf3] text-[#166534]"
                    : "bg-[#f2ecf9] text-[#3b0a6b]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    item.step === 4 ? "bg-[#16a34a]" : "bg-[#3b0a6b]"
                  }`}
                />
                {item.statusLabel}
              </span>
            </div>
          </div>

          {/* Easy Visual Stepper */}
          <div className="mt-6 rounded-[14px] border border-[#efedf6] bg-[#f8f8fb] p-4">
            <div className="grid grid-cols-4 gap-2">
              {STAGES.map((label, idx) => {
                const done = idx < item.step;
                const isCurrent = idx === item.step - 1;
                return (
                  <div key={label} className="flex flex-col items-center text-center">
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-semibold transition-colors duration-200 ${
                        done
                          ? item.step === 4
                            ? "bg-[#16a34a] text-white"
                            : "bg-[#3b0a6b] text-white"
                          : "border border-[#d8d4e5] bg-white text-[#71717f]"
                      } ${isCurrent && item.step < 4 ? "ring-4 ring-[#00e5ff]/30" : ""}`}
                    >
                      {done ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> : idx + 1}
                    </div>
                    <span
                      className={`mt-1.5 text-[11px] font-medium ${
                        done ? "text-[#050505]" : "text-[#71717f]"
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="mt-3.5 border-t border-[#e8e5f1] pt-3 text-center text-[12px] text-[#4a4a57]">
              {item.note}
            </p>
          </div>

          {/* Bottom Trust Pills */}
          <div className="mt-4 flex items-center justify-between gap-2 text-[12px] text-[#4a4a57]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#166534]">
              <ShieldCheck className="h-4 w-4 text-[#16a34a]" strokeWidth={1.8} />
              {item.paymentLabel}
            </span>
            <span className="inline-flex items-center gap-1 text-[#71717f]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#3b0a6b]" strokeWidth={1.8} />
              Live updates
            </span>
          </div>
        </div>

        {/* Friendly Support Bar */}
        <div className="flex items-center justify-between border-t border-[#efedf6] bg-[#050505] px-5 py-3 text-white">
          <span className="inline-flex items-center gap-2 text-[12px] font-medium">
            <MessageCircle className="h-4 w-4 text-[#00e5ff]" strokeWidth={1.8} />
            Need help with an order?
          </span>
          <a
            href="#contact"
            className="text-[12px] font-semibold text-[#00e5ff] hover:underline"
          >
            Chat with us
          </a>
        </div>
      </div>
    </div>
  );
}
