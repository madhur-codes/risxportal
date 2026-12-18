"use client";

import { ArrowRight, Check, Layers, RefreshCw, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ServiceDTO } from "@/lib/types";
import { formatINR } from "@/lib/validators";
import { useAuth } from "./AuthProvider";
import { OrderModal } from "./OrderModal";
import { useToast } from "./ToastProvider";

const PREVIEW_SERVICES: ServiceDTO[] = [
  {
    id: 101,
    name: "Account recovery review",
    description:
      "Get step-by-step help to review and appeal a disabled, locked, or hacked social media account.",
    price: 2499,
    active: true,
    formSchema: [
      { name: "name", label: "Full name", type: "text", required: true },
      { name: "mobile", label: "Mobile number", type: "tel", required: true },
      {
        name: "instagramUsername",
        label: "Instagram username",
        type: "text",
        placeholder: "@username",
        required: true,
      },
      { name: "email", label: "Linked email", type: "email", required: true },
    ],
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: 102,
    name: "Creator profile audit",
    description:
      "Simple, actionable review of your profile bio, reach settings, content setup, and growth plan.",
    price: 999,
    active: true,
    formSchema: [
      { name: "name", label: "Full name", type: "text", required: true },
      {
        name: "profileUrl",
        label: "Profile URL",
        type: "url",
        placeholder: "https://instagram.com/...",
        required: true,
      },
      {
        name: "goal",
        label: "Main goal",
        type: "select",
        options: ["Growth", "Monetization", "Brand setup"],
        required: true,
      },
    ],
    createdAt: "2026-12-02T00:00:00.000Z",
    updatedAt: "2026-12-02T00:00:00.000Z",
  },
  {
    id: 103,
    name: "Account security setup",
    description:
      "Protect your account with proper 2FA, recovery email checks, login alerts, and safety steps.",
    price: 799,
    active: true,
    formSchema: [
      { name: "name", label: "Full name", type: "text", required: true },
      {
        name: "instagramUsername",
        label: "Account username",
        type: "text",
        placeholder: "@username",
        required: true,
      },
      { name: "email", label: "Email address", type: "email", required: true },
    ],
    createdAt: "2026-12-03T00:00:00.000Z",
    updatedAt: "2026-12-03T00:00:00.000Z",
  },
];

export function ServicesSection() {
  const { user, openAuthModal } = useAuth();
  const { notify } = useToast();
  const [services, setServices] = useState<ServiceDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedService, setSelectedService] = useState<ServiceDTO | null>(null);

  const loadServices = useCallback(async () => {
    setLoading(true);
    setError(null);
    setIsPreviewMode(false);
    try {
      const res = await fetch("/api/services", { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.configured === false) {
          setServices(PREVIEW_SERVICES);
          setIsPreviewMode(true);
          return;
        }
        throw new Error(data.message || "Unable to load services right now.");
      }
      setServices(Array.isArray(data.services) ? data.services : []);
    } catch (err) {
      if (process.env.NODE_ENV !== "production") {
        setServices(PREVIEW_SERVICES);
        setIsPreviewMode(true);
        return;
      }
      setError(
        err instanceof Error ? err.message : "Unable to load services right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return services;
    return services.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.description || "").toLowerCase().includes(q)
    );
  }, [services, query]);

  function handleSelect(service: ServiceDTO) {
    if (isPreviewMode) {
      setSelectedService(service);
      return;
    }
    if (!user) {
      notify("Please sign in to place an order.", "info");
      openAuthModal("login");
      return;
    }
    setSelectedService(service);
  }

  return (
    <section
      id="services"
      className="border-t border-[#e6e4ef] bg-white py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-[13px] font-semibold text-[#3b0a6b]">
              Our Services
            </p>
            <h2 className="mt-1.5 text-[30px] font-bold tracking-[-0.02em] text-[#050505] sm:text-[36px]">
              Choose what you need
            </h2>
            <p className="mt-2 max-w-[34rem] text-[15px] leading-6 text-[#4a4a57]">
              Clear pricing with no hidden fees. Click Order Now to share your details and pay securely via Razorpay.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isPreviewMode ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#fde68a] bg-[#fffbeb] px-3 py-1 text-[12px] font-medium text-[#92400e]">
                Sample preview
              </span>
            ) : null}

            <div className="relative w-full sm:w-[240px]">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717f]"
                strokeWidth={1.8}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search services..."
                className="h-10 w-full rounded-[10px] border border-[#dad6e6] bg-[#f8f8fb] pl-9 pr-3 text-[14px] text-[#050505] placeholder:text-[#71717f] focus:border-[#3b0a6b] focus:bg-white"
              />
            </div>
          </div>
        </div>

        <div className="mt-10">
          {loading ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="card-clean h-[290px] rounded-[16px] p-6"
                >
                  <div className="h-11 w-11 rounded-[12px] bg-[#f2f0f7]" />
                  <div className="mt-5 h-5 w-2/3 rounded-[6px] bg-[#f2f0f7]" />
                  <div className="mt-3 h-3.5 w-full rounded-[6px] bg-[#f2f0f7]" />
                  <div className="mt-2 h-3.5 w-4/5 rounded-[6px] bg-[#f2f0f7]" />
                  <div className="mt-14 h-11 w-full rounded-[10px] bg-[#f2f0f7]" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="card-clean flex flex-col items-start justify-between gap-4 rounded-[16px] p-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-[15px] font-semibold text-[#050505]">
                  Unable to load services
                </p>
                <p className="mt-1 text-[14px] text-[#4a4a57]">{error}</p>
              </div>
              <button
                type="button"
                onClick={loadServices}
                className="btn-outline inline-flex h-10 items-center gap-2 rounded-[10px] px-4 text-[14px] font-medium"
              >
                <RefreshCw className="h-4 w-4" strokeWidth={1.7} />
                Try Again
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="card-clean rounded-[16px] p-10 text-center">
              <p className="text-[15px] font-semibold text-[#050505]">
                {services.length === 0
                  ? "No services available right now"
                  : `No services match "${query}"`}
              </p>
              <p className="mt-1 text-[14px] text-[#71717f]">
                {services.length === 0
                  ? "Services added from the Admin Panel will show up here automatically."
                  : "Try clearing the search box to see all services."}
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((service) => (
                <article
                  key={service.id}
                  className="card-interactive flex flex-col justify-between rounded-[16px] p-6"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#f2ecf9] text-[#3b0a6b]">
                        <Layers className="h-5 w-5" strokeWidth={1.8} />
                      </div>
                      <span className="font-mono text-[22px] font-bold text-[#050505] tabular-nums">
                        {formatINR(service.price)}
                      </span>
                    </div>

                    <h3 className="mt-5 text-[18px] font-semibold text-[#050505]">
                      {service.name}
                    </h3>
                    <p className="mt-2 text-[14px] leading-6 text-[#4a4a57]">
                      {service.description ||
                        "Submit your account details and track your request online."}
                    </p>

                    <ul className="mt-5 space-y-2 border-t border-[#efedf6] pt-4 text-[13px] text-[#4a4a57]">
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-[#16a34a]" strokeWidth={2.2} />
                        Secure Razorpay payment
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-[#16a34a]" strokeWidth={2.2} />
                        Live order ID tracking
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-[#16a34a]" strokeWidth={2.2} />
                        Direct WhatsApp & Telegram help
                      </li>
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelect(service)}
                    className="btn-brand mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] text-[14px] font-semibold"
                  >
                    Order Now
                    <ArrowRight className="h-4 w-4" strokeWidth={2} />
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      <OrderModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
      />
    </section>
  );
}
