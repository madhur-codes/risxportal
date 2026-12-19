import { ArrowRight, MessageCircle, Send } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { ThemeToggle } from "@/components/ThemeToggle";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://risxportal.in";
const whatsappUrl = process.env.NEXT_PUBLIC_WHATSAPP_URL || "https://wa.me/14434431135";
const telegramUrl = process.env.NEXT_PUBLIC_TELEGRAM_URL || "https://t.me/risxplugger";

export const metadata: Metadata = {
  title: "FAQ — Payments, Order Tracking & Support",
  description:
    "Frequently asked questions about RISX Portal digital services, Instagram account recovery support, Razorpay payments, and live order tracking.",
  alternates: {
    canonical: "/faq",
  },
  openGraph: {
    title: "RISX Portal FAQ",
    description:
      "Answers about ordering, Razorpay checkout, tracking orders, and contacting RISX Portal support.",
    url: `${siteUrl}/faq`,
    type: "website",
  },
};

const FAQ_ITEMS = [
  {
    q: "What is RISX Portal?",
    a: "RISX Portal is a digital and social media services platform where creators and users can order account recovery reviews, security setups, and profile audits, pay via Razorpay, and track every order online.",
  },
  {
    q: "Why do I need to sign in to view services?",
    a: "Signing in keeps your submitted account details, payment receipts, and order status updates tied safely to your personal account with no clutter before you log in.",
  },
  {
    q: "What payment methods are accepted?",
    a: "All payments are processed securely through Razorpay, supporting UPI apps, debit cards, credit cards, and net banking in INR.",
  },
  {
    q: "How can I track my order status?",
    a: "After signing in, open the Orders tab. Every order gets a unique ID (such as RISX-2041) and shows real-time status: Pending, In Progress, or Completed.",
  },
  {
    q: "What if I close the Razorpay payment window before finishing?",
    a: "Your order stays safely saved as Pending inside the Orders tab. Just tap Pay Now whenever you are ready to complete checkout.",
  },
  {
    q: "How can I contact RISX Portal support?",
    a: "You can reach us directly on WhatsApp (+14434431135) or Telegram (@risxplugger) anytime for guidance before or after placing an order.",
  },
];

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "FAQ", item: `${siteUrl}/faq` },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
    ],
  };

  return (
    <div className="min-h-[100dvh] bg-[#f6f5fa] text-[#050505]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="sticky top-0 z-30 border-b border-[#e6e4ef] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[820px] items-center justify-between gap-4 px-5">
          <BrandMark href="/" size="sm" />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/login"
              className="btn-brand inline-flex h-9 items-center rounded-[10px] px-4 text-[13px] font-semibold"
            >
              Sign in
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[820px] px-5 py-12 sm:py-16">
        <p className="text-[13px] font-semibold text-[#3b0a6b]">FAQ</p>
        <h1 className="mt-2 text-[32px] font-bold leading-[1.15] tracking-[-0.025em] text-[#050505] sm:text-[40px]">
          Frequently asked questions
        </h1>
        <p className="mt-3 text-[15px] leading-6 text-[#4a4a57]">
          Quick answers about RISX Portal services, Razorpay payments, and live order tracking.
        </p>

        <div className="card-clean mt-8 divide-y divide-[#efedf6] overflow-hidden rounded-[18px]">
          {FAQ_ITEMS.map((item) => (
            <section key={item.q} className="p-5 sm:p-6">
              <h2 className="text-[16px] font-semibold text-[#050505]">
                {item.q}
              </h2>
              <p className="mt-2 text-[14px] leading-6 text-[#4a4a57]">
                {item.a}
              </p>
            </section>
          ))}
        </div>

        <div className="card-clean mt-8 flex flex-col justify-between gap-5 rounded-[18px] p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-[17px] font-semibold text-[#050505]">
              Still have a question?
            </h2>
            <p className="mt-1 text-[14px] text-[#4a4a57]">
              Reach us directly or sign in to view available services.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline inline-flex h-10 items-center gap-1.5 rounded-[10px] px-4 text-[13px] font-semibold"
            >
              <MessageCircle className="h-4 w-4 text-[#16a34a]" strokeWidth={2} />
              WhatsApp
            </a>
            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline inline-flex h-10 items-center gap-1.5 rounded-[10px] px-4 text-[13px] font-semibold"
            >
              <Send className="h-4 w-4 text-[#3b0a6b]" strokeWidth={2} />
              Telegram
            </a>
            <Link
              href="/login"
              className="btn-brand inline-flex h-10 items-center gap-1.5 rounded-[10px] px-4 text-[13px] font-semibold"
            >
              Sign in
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </Link>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-4 text-[13px] font-medium text-[#71717f]">
          <Link href="/services-guide" className="text-[#4a4a57] hover:text-[#3b0a6b]">
            Services Guide
          </Link>
          <Link href="/" className="text-[#4a4a57] hover:text-[#3b0a6b]">
            Home
          </Link>
        </div>
      </main>
    </div>
  );
}
