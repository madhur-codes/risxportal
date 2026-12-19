import { ArrowRight, CheckCircle2, MessageCircle, Send, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { ThemeToggle } from "@/components/ThemeToggle";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://risxportal.in";
const whatsappUrl = process.env.NEXT_PUBLIC_WHATSAPP_URL || "https://wa.me/14434431135";
const telegramUrl = process.env.NEXT_PUBLIC_TELEGRAM_URL || "https://t.me/risxplugger";

export const metadata: Metadata = {
  title: "Services Guide — Account Recovery, Security & Creator Support",
  description:
    "Explore RISX Portal services including Instagram and social media account recovery guidance, 2FA account security setup, creator profile audits, and secure Razorpay ordering.",
  alternates: {
    canonical: "/services-guide",
  },
  openGraph: {
    title: "RISX Portal Services Guide",
    description:
      "Social media account recovery, security hardening, and creator support with live order tracking.",
    url: `${siteUrl}/services-guide`,
    type: "article",
  },
};

const SERVICE_GUIDES = [
  {
    title: "Social Media Account Recovery Support",
    description:
      "Structured review and appeal preparation for disabled, suspended, checkpointed, or compromised social media accounts including Instagram.",
    points: [
      "Clear intake checklist so nothing important is missed",
      "Guidance tailored to your account issue and linked contact details",
      "Live status tracking from Pending to Completed",
    ],
  },
  {
    title: "Account Security Setup & Hardening",
    description:
      "Protect creator and business accounts with proper two-factor authentication, recovery email hygiene, login alert configuration, and impersonation steps.",
    points: [
      "2FA and backup code safety checklist",
      "Suspicious session and app permission review",
      "Action plan for preventing future lockouts",
    ],
  },
  {
    title: "Creator Profile Audits & Growth Guidance",
    description:
      "Practical review of profile positioning, bio clarity, reach hygiene, and account readiness for creators and growing digital brands.",
    points: [
      "Honest feedback on profile setup and bio structure",
      "Recommendations for reach, retention, and brand trust",
      "Direct follow-up support via WhatsApp and Telegram",
    ],
  },
];

export default function ServicesGuidePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "Services Guide",
            item: `${siteUrl}/services-guide`,
          },
        ],
      },
      {
        "@type": "Service",
        name: "Digital & Social Media Account Services",
        provider: {
          "@type": "Organization",
          name: "RISX Portal",
          url: siteUrl,
        },
        areaServed: "IN",
        description:
          "Social media account recovery support, account security setup, and creator profile guidance with Razorpay checkout and online tracking.",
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
        <div className="mx-auto flex h-16 max-w-[960px] items-center justify-between gap-4 px-5">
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

      <main className="mx-auto max-w-[960px] px-5 py-12 sm:py-16">
        <div className="max-w-[40rem]">
          <p className="text-[13px] font-semibold text-[#3b0a6b]">
            Services Guide
          </p>
          <h1 className="mt-2 text-[32px] font-bold leading-[1.15] tracking-[-0.025em] text-[#050505] sm:text-[42px]">
            Social media account recovery, security, and creator support
          </h1>
          <p className="mt-4 text-[16px] leading-7 text-[#4a4a57]">
            RISX Portal helps creators and everyday users handle social media account issues cleanly — with structured order forms, secure Razorpay payments, and live online status updates instead of messy chat threads.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {SERVICE_GUIDES.map((item) => (
            <article key={item.title} className="card-clean flex flex-col justify-between rounded-[18px] p-6">
              <div>
                <h2 className="text-[18px] font-semibold text-[#050505]">
                  {item.title}
                </h2>
                <p className="mt-2 text-[14px] leading-6 text-[#4a4a57]">
                  {item.description}
                </p>
                <ul className="mt-5 space-y-2 border-t border-[#efedf6] pt-4 text-[13px] text-[#4a4a57]">
                  {item.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#16a34a]"
                        strokeWidth={2}
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        <section className="card-clean mt-10 rounded-[20px] p-6 sm:p-8">
          <h2 className="text-[22px] font-bold text-[#050505]">
            How ordering works on RISX Portal
          </h2>
          <ol className="mt-5 grid gap-5 sm:grid-cols-3">
            {[
              {
                step: "1",
                title: "Sign in or register",
                body: "Create a free account in seconds with your name and email.",
              },
              {
                step: "2",
                title: "Pick a service & pay",
                body: "Fill out the short form and pay securely through Razorpay (UPI, cards, or net banking).",
              },
              {
                step: "3",
                title: "Track online",
                body: "Follow your order ID from Pending to In Progress to Completed inside My Orders.",
              },
            ].map((s) => (
              <li key={s.step} className="rounded-[14px] border border-[#efedf6] bg-[#faf9fd] p-4">
                <span className="font-mono text-[12px] font-semibold text-[#3b0a6b]">
                  Step {s.step}
                </span>
                <h3 className="mt-1.5 text-[15px] font-semibold text-[#050505]">
                  {s.title}
                </h3>
                <p className="mt-1 text-[13px] leading-5 text-[#4a4a57]">
                  {s.body}
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/login"
              className="btn-brand inline-flex h-11 items-center gap-2 rounded-[10px] px-5 text-[14px] font-semibold"
            >
              Get Started
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline inline-flex h-11 items-center gap-2 rounded-[10px] px-4 text-[14px] font-semibold"
            >
              <MessageCircle className="h-4 w-4 text-[#16a34a]" strokeWidth={2} />
              WhatsApp
            </a>
            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline inline-flex h-11 items-center gap-2 rounded-[10px] px-4 text-[14px] font-semibold"
            >
              <Send className="h-4 w-4 text-[#3b0a6b]" strokeWidth={2} />
              Telegram
            </a>
          </div>
        </section>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-[13px] text-[#71717f]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[#16a34a]" strokeWidth={2} />
            Server-verified Razorpay checkout
          </span>
          <div className="flex items-center gap-4 font-medium">
            <Link href="/faq" className="text-[#4a4a57] hover:text-[#3b0a6b]">
              Read FAQ
            </Link>
            <Link href="/" className="text-[#4a4a57] hover:text-[#3b0a6b]">
              Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
