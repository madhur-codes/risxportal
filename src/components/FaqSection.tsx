"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";

const FAQS = [
  {
    q: "How do I place an order?",
    a: "Pick any service above, click Order Now, sign in (or create an account in seconds), fill in the requested account details, and complete payment via Razorpay.",
  },
  {
    q: "What payment methods are accepted?",
    a: "All major UPI apps, debit cards, credit cards, and net banking are supported securely through Razorpay checkout.",
  },
  {
    q: "How can I track my order status?",
    a: "Open the My Orders page from the top menu anytime. Every order shows its unique ID (like RISX-2041), payment confirmation, and live status: Pending, In Progress, or Completed.",
  },
  {
    q: "What if I close the payment window before finishing?",
    a: "No worries — your order stays saved in My Orders as Pending. Just open My Orders and click Pay Now whenever you are ready to finish payment.",
  },
  {
    q: "Need help choosing the right service?",
    a: "Reach out directly on WhatsApp or Telegram using the contact buttons below and our team will guide you before you place an order.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <section
      id="faq"
      className="border-t border-[#e6e4ef] bg-[#f8f8fb] py-20 lg:py-24"
    >
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
        <div>
          <p className="text-[13px] font-semibold text-[#3b0a6b]">FAQ</p>
          <h2 className="mt-1.5 text-[30px] font-bold tracking-[-0.02em] text-[#050505] sm:text-[34px]">
            Common questions
          </h2>
          <p className="mt-2.5 text-[15px] leading-6 text-[#4a4a57]">
            Everything you need to know about ordering, payments, and tracking on RISX GTI.
          </p>
        </div>

        <div className="divide-y divide-[#e6e4ef] overflow-hidden rounded-[16px] border border-[#e6e4ef] bg-white">
          {FAQS.map((item, idx) => {
            const open = openIndex === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(open ? -1 : idx)}
                  aria-expanded={open}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-semibold text-[#050505] transition-colors duration-150 hover:bg-[#faf9fd]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#3b0a6b] transition-transform duration-200 ${
                      open ? "rotate-180" : ""
                    }`}
                    strokeWidth={2}
                  />
                </button>
                {open ? (
                  <p className="px-5 pb-5 text-[14px] leading-6 text-[#4a4a57]">
                    {item.a}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
