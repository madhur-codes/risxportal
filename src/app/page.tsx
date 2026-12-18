import {
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Headphones,
  MessageCircle,
  PackageCheck,
  Send,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { AuthModal } from "@/components/AuthModal";
import { FaqSection } from "@/components/FaqSection";
import { Footer } from "@/components/Footer";
import { HeroActions } from "@/components/HeroActions";
import { HeroDeskPreview } from "@/components/HeroDeskPreview";
import { Navbar } from "@/components/Navbar";
import { ServicesSection } from "@/components/ServicesSection";

const STEPS = [
  {
    number: "1",
    icon: ClipboardList,
    title: "Pick a service",
    description:
      "Browse the services list above, check the clear INR price, and click Order Now.",
  },
  {
    number: "2",
    icon: CreditCard,
    title: "Enter details & pay",
    description:
      "Fill out the short form with your account info and pay securely with UPI, card, or net banking.",
  },
  {
    number: "3",
    icon: PackageCheck,
    title: "Track your order",
    description:
      "Open My Orders anytime to see updates from Pending to In Progress to Completed.",
  },
];

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: "Safe & verified payments",
    description:
      "Every payment is processed via Razorpay and verified on our server before work begins.",
  },
  {
    icon: Zap,
    title: "Simple & fast process",
    description:
      "No confusing forms or long email chains. Everything you need is in one clean account.",
  },
  {
    icon: Headphones,
    title: "Real human support",
    description:
      "Have a question before or after ordering? Message us directly on WhatsApp or Telegram.",
  },
];

export default function HomePage() {
  const whatsappUrl =
    process.env.NEXT_PUBLIC_WHATSAPP_URL ||
    "https://wa.me/message/CY6DM47JNYZAK1?src=qr";
  const telegramUrl =
    process.env.NEXT_PUBLIC_TELEGRAM_URL || "https://t.me/risxportal";

  return (
    <div className="min-h-screen bg-[#f8f8fb] text-[#050505]">
      <Navbar />

      <main>
        {/* Clean, Friendly Split Hero */}
        <section id="home" className="hero-soft-bg py-14 sm:py-20 lg:py-24">
          <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-5 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10 lg:px-8">
            <div>
              <span className="fade-up inline-flex items-center gap-2 rounded-full border border-[#e0d4f0] bg-[#f2ecf9] px-3.5 py-1.5 text-[13px] font-semibold text-[#3b0a6b]">
                <span className="h-2 w-2 rounded-full bg-[#00e5ff]" aria-hidden="true" />
                Digital & Social Media Services
              </span>

              <h1 className="fade-up-1 mt-5 text-[36px] font-bold leading-[1.12] tracking-[-0.025em] text-[#050505] sm:text-[48px] lg:text-[52px]">
                Get help with your social accounts, the simple way
              </h1>

              <p className="fade-up-1 mt-4 max-w-[34rem] text-[17px] leading-[1.6] text-[#4a4a57]">
                Recover accounts, improve security, and manage your online presence. Pay safely with Razorpay and track every order online.
              </p>

              <HeroActions />

              <div className="fade-up-2 mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-[13px] font-medium text-[#4a4a57]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#16a34a]" strokeWidth={2} />
                  Razorpay secured
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#16a34a]" strokeWidth={2} />
                  Online order tracking
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#16a34a]" strokeWidth={2} />
                  24/7 support
                </span>
              </div>
            </div>

            <HeroDeskPreview />
          </div>
        </section>

        {/* Services right after Hero so users can order fast */}
        <ServicesSection />

        {/* Simple 3-Step Guide */}
        <section
          id="how-it-works"
          className="border-t border-[#e6e4ef] bg-[#f8f8fb] py-20 lg:py-24"
        >
          <div className="mx-auto max-w-[1200px] px-5 lg:px-8">
            <div className="mx-auto max-w-[36rem] text-center">
              <p className="text-[13px] font-semibold text-[#3b0a6b]">
                How it works
              </p>
              <h2 className="mt-1.5 text-[30px] font-bold tracking-[-0.02em] text-[#050505] sm:text-[36px]">
                Order in 3 easy steps
              </h2>
              <p className="mt-2 text-[15px] text-[#4a4a57]">
                Everything is clear and straightforward from start to finish.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.number}
                    className="card-clean rounded-[16px] p-6 sm:p-7"
                  >
                    <div className="flex items-center justify-between">
                      <div className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#f2ecf9] text-[#3b0a6b]">
                        <Icon className="h-5 w-5" strokeWidth={1.8} />
                      </div>
                      <span className="font-mono text-[13px] font-semibold text-[#71717f]">
                        Step {step.number}
                      </span>
                    </div>
                    <h3 className="mt-5 text-[18px] font-semibold text-[#050505]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-6 text-[#4a4a57]">
                      {step.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bold #050505 + #3b0a6b + #00e5ff Brand Trust Band */}
        <section className="dark-brand-band py-20 text-white lg:py-24">
          <div className="mx-auto max-w-[1200px] px-5 lg:px-8">
            <div className="max-w-[36rem]">
              <p className="text-[13px] font-semibold text-[#00e5ff]">
                Why RISX GTI
              </p>
              <h2 className="mt-1.5 text-[30px] font-bold tracking-[-0.02em] text-white sm:text-[36px]">
                Built to be clear, safe, and reliable
              </h2>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {BENEFITS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-[16px] border border-white/12 bg-white/[0.05] p-6 backdrop-blur-sm"
                  >
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#3b0a6b] text-[#00e5ff]">
                      <Icon className="h-5 w-5" strokeWidth={1.8} />
                    </div>
                    <h3 className="mt-5 text-[18px] font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-6 text-white/75">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Friendly FAQ */}
        <FaqSection />

        {/* Contact Help Banner */}
        <section
          id="contact"
          className="border-t border-[#e6e4ef] bg-white py-20 lg:py-24"
        >
          <div className="mx-auto max-w-[1200px] px-5 lg:px-8">
            <div className="flex flex-col justify-between gap-8 rounded-[20px] border border-[#e2d4f0] bg-[#f7f3fc] p-8 sm:p-10 lg:flex-row lg:items-center">
              <div className="max-w-[34rem]">
                <p className="text-[13px] font-semibold text-[#3b0a6b]">
                  Need Help?
                </p>
                <h2 className="mt-1.5 text-[26px] font-bold tracking-[-0.02em] text-[#050505] sm:text-[32px]">
                  Have a question before you order?
                </h2>
                <p className="mt-2 text-[15px] leading-6 text-[#4a4a57]">
                  Chat directly with our team on WhatsApp or Telegram. We will help you pick the right service or check your order ID.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={whatsappUrl || "https://wa.me/"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-brand inline-flex h-12 items-center gap-2 rounded-[10px] px-6 text-[14px] font-semibold"
                >
                  <MessageCircle className="h-4 w-4 text-[#00e5ff]" strokeWidth={2} />
                  WhatsApp
                  <ArrowUpRight className="h-4 w-4 opacity-70" strokeWidth={2} />
                </a>
                <a
                  href={telegramUrl || "https://t.me/"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline inline-flex h-12 items-center gap-2 rounded-[10px] px-6 text-[14px] font-semibold"
                >
                  <Send className="h-4 w-4 text-[#3b0a6b]" strokeWidth={2} />
                  Telegram
                  <ArrowUpRight className="h-4 w-4 text-[#71717f]" strokeWidth={2} />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <AuthModal />
    </div>
  );
}
