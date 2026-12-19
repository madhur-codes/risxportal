"use client";

import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Headphones,
  Home,
  Layers,
  Loader2,
  LogOut,
  MessageCircle,
  Moon,
  Package,
  RefreshCw,
  Search,
  Send,
  Shield,
  ShieldCheck,
  Sun,
  User as UserIcon,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { OrderDTO, OrderStatus, ServiceDTO } from "@/lib/types";
import { formatDateShort, formatINR } from "@/lib/validators";
import { AuthModal } from "./AuthModal";
import { useAuth } from "./AuthProvider";
import { BrandMark } from "./BrandMark";
import { OrderModal } from "./OrderModal";
import { OrderStatusBadge, PaymentStatusBadge } from "./StatusBadge";
import { useTheme } from "./ThemeProvider";
import { ThemeToggle } from "./ThemeToggle";
import { useToast } from "./ToastProvider";

type AppTab = "home" | "services" | "orders" | "help";

const ORDER_FILTERS: Array<{ label: string; value: "ALL" | OrderStatus }> = [
  { label: "All", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "In Progress", value: "PROCESSING" },
  { label: "Completed", value: "COMPLETED" },
];

const QUICK_FAQS = [
  {
    q: "How do I place an order?",
    a: "Tap Services, pick what you need, fill in the short form, and pay securely using Razorpay (UPI, card, or net banking).",
  },
  {
    q: "How do I track my order?",
    a: "Open the Orders tab anytime to check live status: Pending, In Progress, or Completed.",
  },
  {
    q: "What if payment is interrupted?",
    a: "Your order stays saved as Pending in the Orders tab. Just tap Pay Now to finish it.",
  },
];

interface AppPortalProps {
  whatsappUrl: string;
  telegramUrl: string;
}

export function AppPortal({ whatsappUrl, telegramUrl }: AppPortalProps) {
  const { user, loading: authLoading, openAuthModal, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const { notify } = useToast();

  const [tab, setTab] = useState<AppTab>("home");
  const [services, setServices] = useState<ServiceDTO[]>([]);
  const [servicesLoading, setServicesLoading] = useState(false);
  const [servicesError, setServicesError] = useState<string | null>(null);
  const [serviceQuery, setServiceQuery] = useState("");
  const [selectedService, setSelectedService] = useState<ServiceDTO | null>(null);

  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [orderFilter, setOrderFilter] = useState<"ALL" | OrderStatus>("ALL");
  const [expandedOrderId, setExpandedOrderId] = useState<number | null>(null);
  const [retryingOrderId, setRetryingOrderId] = useState<number | null>(null);
  const [openFaq, setOpenFaq] = useState<number>(0);

  const loadServices = useCallback(async () => {
    setServicesLoading(true);
    setServicesError(null);
    try {
      const res = await fetch("/api/services", { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Could not load services.");
      }
      setServices(Array.isArray(data.services) ? data.services : []);
    } catch (err) {
      setServicesError(err instanceof Error ? err.message : "Could not load services.");
    } finally {
      setServicesLoading(false);
    }
  }, []);

  const loadOrders = useCallback(async () => {
    setOrdersLoading(true);
    setOrdersError(null);
    try {
      const res = await fetch("/api/orders/my", {
        cache: "no-store",
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Could not load orders.");
      }
      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (err) {
      setOrdersError(err instanceof Error ? err.message : "Could not load orders.");
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    void loadServices();
    void loadOrders();
  }, [user, loadServices, loadOrders]);

  async function handleLogout() {
    await logout();
    setOrders([]);
    setTab("home");
    notify("Signed out.", "info");
  }

  async function retryPayment(order: OrderDTO) {
    if (typeof window.Razorpay === "undefined") {
      notify("Payment window failed to load. Refresh and try again.", "error");
      return;
    }
    setRetryingOrderId(order.id);
    try {
      const res = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ orderId: order.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not start payment.");

      const rp = new window.Razorpay({
        key: data.keyId,
        amount: Number(data.amount),
        currency: data.currency || "INR",
        name: "RISX Portal",
        description: order.service?.name || "Service order",
        order_id: data.razorpayOrderId,
        prefill: { name: user?.name || "", email: user?.email || "" },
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
      setRetryingOrderId(null);
    }
  }

  const filteredServices = useMemo(() => {
    const q = serviceQuery.trim().toLowerCase();
    if (!q) return services;
    return services.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.description || "").toLowerCase().includes(q)
    );
  }, [services, serviceQuery]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === "ALL") return orders;
    return orders.filter((o) => o.status === orderFilter);
  }, [orders, orderFilter]);

  const activeCount = useMemo(
    () => orders.filter((o) => o.status === "PENDING" || o.status === "PROCESSING").length,
    [orders]
  );
  const completedCount = useMemo(
    () => orders.filter((o) => o.status === "COMPLETED").length,
    [orders]
  );

  // Brief clean loading screen while checking existing session cookie
  if (authLoading) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#f6f5fa] px-5">
        <BrandMark href="/" />
        <Loader2 className="mt-5 h-5 w-5 animate-spin text-[#3b0a6b]" strokeWidth={2} />
      </div>
    );
  }

  // ==========================================================
  // LOGGED-OUT VIEW: Super clean, minimal, mobile-first entry
  // ==========================================================
  if (!user) {
    return (
      <div className="hero-soft-bg flex min-h-[100dvh] flex-col justify-between">
        <header className="mx-auto flex h-16 w-full max-w-[1040px] items-center justify-between px-5">
          <BrandMark href="/" />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="btn-outline inline-flex h-9 items-center rounded-[10px] px-4 text-[14px] font-semibold"
            >
              Sign in
            </button>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-[460px] flex-1 flex-col items-center justify-center px-5 py-8">
          <div className="card-clean w-full rounded-[24px] p-6 text-center sm:p-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f2ecf9] px-3 py-1 text-[12px] font-semibold text-[#3b0a6b]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00e5ff]" aria-hidden="true" />
              RISX Portal
            </span>

            <h1 className="mt-4 text-[28px] font-bold leading-[1.18] tracking-[-0.025em] text-[#050505] sm:text-[32px]">
              Digital services, made simple
            </h1>

            <p className="mt-2.5 text-[15px] leading-6 text-[#4a4a57]">
              Sign in to view services, place orders, and track every update in one place.
            </p>

            <div className="mt-7 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="btn-brand inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px] text-[15px] font-semibold"
              >
                Sign in
                <ArrowRight className="h-4 w-4" strokeWidth={2} />
              </button>

              <button
                type="button"
                onClick={() => openAuthModal("register")}
                className="btn-outline inline-flex h-12 w-full items-center justify-center rounded-[12px] text-[15px] font-semibold"
              >
                Create free account
              </button>
            </div>

            <div className="mt-6 flex items-center justify-center gap-2 text-[12px] font-medium text-[#71717f]">
              <ShieldCheck className="h-4 w-4 text-[#16a34a]" strokeWidth={1.8} />
              Secure Razorpay checkout after login
            </div>
          </div>

          <div className="mt-5 flex w-full items-center justify-center gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[12px] text-[13px] font-semibold"
            >
              <MessageCircle className="h-4 w-4 text-[#16a34a]" strokeWidth={2} />
              WhatsApp
            </a>
            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[12px] text-[13px] font-semibold"
            >
              <Send className="h-4 w-4 text-[#3b0a6b]" strokeWidth={2} />
              Telegram
            </a>
          </div>
        </main>

        <footer className="px-5 py-5 text-center text-[12px] text-[#71717f]">
          <div className="mb-1.5 flex items-center justify-center gap-4 font-medium">
            <Link href="/services-guide" className="hover:text-[#3b0a6b]">
              Services Guide
            </Link>
            <Link href="/faq" className="hover:text-[#3b0a6b]">
              FAQ
            </Link>
          </div>
          <p>© 2026 RISX Portal · Social media account recovery, security & creator services</p>
        </footer>

        <AuthModal />
      </div>
    );
  }

  // ==========================================================
  // LOGGED-IN VIEW: Full Mobile-First App Portal with Extra Options
  // ==========================================================
  const firstName = user.name.trim().split(/\s+/)[0] || "there";

  const NAV_TABS: Array<{ key: AppTab; label: string; icon: typeof Home; badge?: number }> = [
    { key: "home", label: "Home", icon: Home },
    { key: "services", label: "Services", icon: Layers },
    { key: "orders", label: "Orders", icon: Package, badge: activeCount > 0 ? activeCount : undefined },
    { key: "help", label: "Help", icon: Headphones },
  ];

  return (
    <div className="min-h-[100dvh] bg-[#f6f5fa] pb-24 text-[#050505] md:pb-10">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 border-b border-[#e6e4ef] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-4 px-4 sm:px-6">
          <BrandMark href="/" size="sm" />

          {/* Desktop Tabs */}
          <nav aria-label="App navigation" className="hidden items-center gap-1 md:flex">
            {NAV_TABS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`inline-flex h-10 items-center gap-2 rounded-[10px] px-4 text-[14px] font-semibold transition-colors duration-150 ${
                    active
                      ? "bg-[#3b0a6b] text-white"
                      : "text-[#4a4a57] hover:bg-[#f2f0f7] hover:text-[#050505]"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${active ? "text-[#00e5ff]" : "text-[#71717f]"}`}
                    strokeWidth={1.8}
                  />
                  {item.label}
                  {item.badge ? (
                    <span
                      className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none tabular-nums ${
                        active ? "bg-[#00e5ff] text-[#050505]" : "bg-[#f2ecf9] text-[#3b0a6b]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            {user.role === "ADMIN" ? (
              <Link
                href="/admin"
                className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#f2ecf9] px-3 text-[13px] font-semibold text-[#3b0a6b] hover:bg-[#e8ddf5]"
              >
                <Shield className="h-3.5 w-3.5" strokeWidth={2} />
                <span className="hidden sm:inline">Admin</span>
              </Link>
            ) : null}

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              className="btn-outline inline-flex h-9 items-center gap-1.5 rounded-[10px] px-3 text-[13px] font-medium"
            >
              <LogOut className="h-3.5 w-3.5 text-[#71717f]" strokeWidth={1.8} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1120px] px-4 py-5 sm:px-6 sm:py-8">
        {/* HOME TAB */}
        {tab === "home" ? (
          <div className="space-y-5">
            {/* Greeting + Quick Action Banner */}
            <div className="dark-brand-band rounded-[20px] p-5 text-white sm:p-7">
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-[13px] font-medium text-[#00e5ff]">
                    Welcome back
                  </p>
                  <h1 className="mt-1 text-[26px] font-bold tracking-[-0.02em] sm:text-[30px]">
                    Hi, {firstName}
                  </h1>
                  <p className="mt-1 text-[14px] text-white/75">
                    Pick a service to start a new order or track your active requests.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setTab("services")}
                    className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[10px] bg-[#00e5ff] px-5 text-[14px] font-semibold text-[#050505] hover:brightness-105 sm:flex-none"
                  >
                    New Order
                    <ArrowRight className="h-4 w-4" strokeWidth={2} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("orders")}
                    className="inline-flex h-11 flex-1 items-center justify-center rounded-[10px] border border-white/20 bg-white/10 px-5 text-[14px] font-semibold text-white hover:bg-white/15 sm:flex-none"
                  >
                    My Orders
                  </button>
                </div>
              </div>
            </div>

            {/* 3 Clean Summary Tiles */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => {
                  setOrderFilter("ALL");
                  setTab("orders");
                }}
                className="card-interactive rounded-[16px] p-4 text-left"
              >
                <p className="text-[12px] font-medium text-[#71717f]">Total</p>
                <p className="mt-1 font-mono text-[24px] font-bold text-[#050505] tabular-nums sm:text-[28px]">
                  {orders.length}
                </p>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOrderFilter("PROCESSING");
                  setTab("orders");
                }}
                className="card-interactive rounded-[16px] p-4 text-left"
              >
                <p className="text-[12px] font-medium text-[#71717f]">Active</p>
                <p className="mt-1 font-mono text-[24px] font-bold text-[#3b0a6b] tabular-nums sm:text-[28px]">
                  {activeCount}
                </p>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOrderFilter("COMPLETED");
                  setTab("orders");
                }}
                className="card-interactive rounded-[16px] p-4 text-left"
              >
                <p className="text-[12px] font-medium text-[#71717f]">Done</p>
                <p className="mt-1 font-mono text-[24px] font-bold text-[#16a34a] tabular-nums sm:text-[28px]">
                  {completedCount}
                </p>
              </button>
            </div>

            {/* Quick Services Snapshot */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[17px] font-bold text-[#050505]">
                  Available Services
                </h2>
                <button
                  type="button"
                  onClick={() => setTab("services")}
                  className="text-[13px] font-semibold text-[#3b0a6b] hover:underline"
                >
                  See all
                </button>
              </div>

              {servicesLoading ? (
                <div className="card-clean flex h-28 items-center justify-center rounded-[16px]">
                  <Loader2 className="h-5 w-5 animate-spin text-[#3b0a6b]" strokeWidth={2} />
                </div>
              ) : services.length === 0 ? (
                <div className="card-clean rounded-[16px] p-6 text-center">
                  <p className="text-[14px] font-semibold text-[#050505]">
                    No services published yet
                  </p>
                  <p className="mt-1 text-[13px] text-[#71717f]">
                    {user.role === "ADMIN"
                      ? "Add your first service from the Admin Panel."
                      : "Check back soon or message us on WhatsApp for help."}
                  </p>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {services.slice(0, 3).map((service) => (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => setSelectedService(service)}
                      className="card-interactive flex flex-col justify-between rounded-[16px] p-4 text-left"
                    >
                      <div>
                        <h3 className="text-[15px] font-semibold text-[#050505]">
                          {service.name}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-[13px] text-[#4a4a57]">
                          {service.description || "Tap to submit details and order."}
                        </p>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-[#efedf6] pt-3">
                        <span className="font-mono text-[16px] font-bold text-[#050505] tabular-nums">
                          {formatINR(service.price)}
                        </span>
                        <span className="text-[13px] font-semibold text-[#3b0a6b]">
                          Order →
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Recent Orders Snapshot */}
            {orders.length > 0 ? (
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-[17px] font-bold text-[#050505]">
                    Recent Orders
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab("orders")}
                    className="text-[13px] font-semibold text-[#3b0a6b] hover:underline"
                  >
                    View all
                  </button>
                </div>

                <div className="card-clean divide-y divide-[#efedf6] overflow-hidden rounded-[16px]">
                  {orders.slice(0, 3).map((order) => (
                    <button
                      key={order.id}
                      type="button"
                      onClick={() => {
                        setExpandedOrderId(order.id);
                        setTab("orders");
                      }}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[#faf9fd]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold text-[#050505]">
                          {order.service?.name || "Service"}
                        </p>
                        <p className="font-mono text-[12px] text-[#71717f]">
                          {order.orderNumber}
                        </p>
                      </div>
                      <OrderStatusBadge status={order.status} />
                    </button>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Quick Support Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="card-interactive flex h-14 items-center justify-center gap-2 rounded-[14px] text-[14px] font-semibold text-[#050505]"
              >
                <MessageCircle className="h-4 w-4 text-[#16a34a]" strokeWidth={2} />
                WhatsApp Support
              </a>
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="card-interactive flex h-14 items-center justify-center gap-2 rounded-[14px] text-[14px] font-semibold text-[#050505]"
              >
                <Send className="h-4 w-4 text-[#3b0a6b]" strokeWidth={2} />
                Telegram Support
              </a>
            </div>
          </div>
        ) : null}

        {/* SERVICES TAB */}
        {tab === "services" ? (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#050505]">
                  Services
                </h1>
                <p className="text-[14px] text-[#4a4a57]">
                  Choose a service to submit your details and pay via Razorpay.
                </p>
              </div>
              <div className="relative w-full sm:w-[260px]">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717f]"
                  strokeWidth={1.8}
                />
                <input
                  type="search"
                  value={serviceQuery}
                  onChange={(e) => setServiceQuery(e.target.value)}
                  placeholder="Search services..."
                  className="h-11 w-full rounded-[12px] border border-[#dad6e6] bg-white pl-10 pr-3 text-[14px] text-[#050505] placeholder:text-[#71717f] focus:border-[#3b0a6b]"
                />
              </div>
            </div>

            {servicesLoading ? (
              <div className="card-clean flex h-40 items-center justify-center rounded-[16px]">
                <Loader2 className="h-5 w-5 animate-spin text-[#3b0a6b]" strokeWidth={2} />
              </div>
            ) : servicesError ? (
              <div className="card-clean rounded-[16px] p-6 text-center">
                <p className="text-[14px] font-medium text-[#b91c1c]">{servicesError}</p>
                <button
                  type="button"
                  onClick={loadServices}
                  className="btn-outline mt-4 inline-flex h-10 items-center gap-2 rounded-[10px] px-4 text-[14px] font-medium"
                >
                  <RefreshCw className="h-4 w-4" strokeWidth={1.8} />
                  Try Again
                </button>
              </div>
            ) : filteredServices.length === 0 ? (
              <div className="card-clean rounded-[16px] p-10 text-center">
                <p className="text-[15px] font-semibold text-[#050505]">
                  {services.length === 0
                    ? "No services available right now"
                    : `No match for "${serviceQuery}"`}
                </p>
                <p className="mt-1 text-[14px] text-[#71717f]">
                  {services.length === 0
                    ? "Once services are added in Admin, they appear here automatically."
                    : "Clear search to see all available services."}
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredServices.map((service) => (
                  <div
                    key={service.id}
                    className="card-clean flex flex-col justify-between rounded-[18px] p-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#f2ecf9] text-[#3b0a6b]">
                          <Layers className="h-5 w-5" strokeWidth={1.8} />
                        </div>
                        <span className="font-mono text-[20px] font-bold text-[#050505] tabular-nums">
                          {formatINR(service.price)}
                        </span>
                      </div>
                      <h2 className="mt-4 text-[17px] font-semibold text-[#050505]">
                        {service.name}
                      </h2>
                      <p className="mt-1.5 text-[14px] leading-6 text-[#4a4a57]">
                        {service.description ||
                          "Fill in your details and complete secure payment."}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedService(service)}
                      className="btn-brand mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] text-[14px] font-semibold"
                    >
                      Order Now
                      <ArrowRight className="h-4 w-4" strokeWidth={2} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}

        {/* ORDERS TAB */}
        {tab === "orders" ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#050505]">
                  My Orders
                </h1>
                <p className="text-[14px] text-[#4a4a57]">
                  Track status and finish any pending payments.
                </p>
              </div>
              <button
                type="button"
                onClick={loadOrders}
                className="btn-outline inline-flex h-10 items-center gap-1.5 rounded-[10px] px-3.5 text-[13px] font-medium"
              >
                <RefreshCw className="h-4 w-4 text-[#3b0a6b]" strokeWidth={1.8} />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>

            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
              {ORDER_FILTERS.map((item) => {
                const active = orderFilter === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setOrderFilter(item.value)}
                    className={`h-9 shrink-0 rounded-full px-4 text-[13px] font-semibold transition-colors ${
                      active
                        ? "bg-[#3b0a6b] text-white"
                        : "border border-[#e0ddec] bg-white text-[#4a4a57]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {ordersLoading ? (
              <div className="card-clean flex h-40 items-center justify-center rounded-[16px]">
                <Loader2 className="h-5 w-5 animate-spin text-[#3b0a6b]" strokeWidth={2} />
              </div>
            ) : ordersError ? (
              <div className="card-clean rounded-[16px] p-6 text-center">
                <p className="text-[14px] text-[#b91c1c]">{ordersError}</p>
                <button
                  type="button"
                  onClick={loadOrders}
                  className="btn-outline mt-4 h-10 rounded-[10px] px-4 text-[14px] font-medium"
                >
                  Try Again
                </button>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="card-clean rounded-[16px] p-10 text-center">
                <p className="text-[15px] font-semibold text-[#050505]">
                  {orders.length === 0 ? "No orders yet" : "No orders here"}
                </p>
                <p className="mt-1 text-[14px] text-[#71717f]">
                  {orders.length === 0
                    ? "Open Services to place your first order."
                    : "Try switching the filter to All."}
                </p>
                {orders.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => setTab("services")}
                    className="btn-brand mt-5 inline-flex h-11 items-center rounded-[10px] px-5 text-[14px] font-semibold"
                  >
                    Browse Services
                  </button>
                ) : null}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map((order) => {
                  const expanded = expandedOrderId === order.id;
                  const needsPayment =
                    order.status === "PENDING" && order.payment?.status !== "PAID";
                  return (
                    <div key={order.id} className="card-clean overflow-hidden rounded-[16px]">
                      <div className="p-4 sm:p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <span className="font-mono text-[12px] font-semibold text-[#3b0a6b]">
                              {order.orderNumber}
                            </span>
                            <h2 className="mt-1 text-[16px] font-semibold text-[#050505]">
                              {order.service?.name || "Digital service"}
                            </h2>
                            <p className="mt-0.5 text-[12px] text-[#71717f]">
                              {formatDateShort(order.createdAt)} · Qty {order.quantity}
                            </p>
                          </div>
                          <OrderStatusBadge status={order.status} />
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#efedf6] pt-3">
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-[16px] font-bold text-[#050505] tabular-nums">
                              {formatINR(order.totalAmount)}
                            </span>
                            <PaymentStatusBadge
                              status={order.payment?.status ?? "PENDING"}
                            />
                          </div>

                          <div className="flex items-center gap-2">
                            {needsPayment ? (
                              <button
                                type="button"
                                disabled={retryingOrderId === order.id}
                                onClick={() => retryPayment(order)}
                                className="btn-brand inline-flex h-9 items-center gap-1.5 rounded-[8px] px-3.5 text-[13px] font-semibold disabled:opacity-60"
                              >
                                {retryingOrderId === order.id ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <CreditCard className="h-3.5 w-3.5" />
                                )}
                                Pay Now
                              </button>
                            ) : null}

                            <button
                              type="button"
                              onClick={() => setExpandedOrderId(expanded ? null : order.id)}
                              className="btn-outline inline-flex h-9 items-center gap-1 rounded-[8px] px-3 text-[12px] font-semibold"
                            >
                              Details
                              {expanded ? (
                                <ChevronUp className="h-3.5 w-3.5" strokeWidth={2} />
                              ) : (
                                <ChevronDown className="h-3.5 w-3.5" strokeWidth={2} />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {expanded ? (
                        <div className="border-t border-[#efedf6] bg-[#faf9fd] px-4 py-4 sm:px-5">
                          <dl className="grid gap-3 sm:grid-cols-2">
                            {order.customerDetails &&
                            typeof order.customerDetails === "object"
                              ? Object.entries(order.customerDetails).map(([k, v]) => (
                                  <div key={k}>
                                    <dt className="text-[12px] font-medium text-[#71717f]">
                                      {k}
                                    </dt>
                                    <dd className="mt-0.5 break-all text-[14px] font-medium text-[#050505]">
                                      {String(v ?? "—")}
                                    </dd>
                                  </div>
                                ))
                              : null}
                            {order.payment?.transactionId ? (
                              <div>
                                <dt className="text-[12px] font-medium text-[#71717f]">
                                  Payment ID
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
        ) : null}

        {/* HELP & ACCOUNT TAB */}
        {tab === "help" ? (
          <div className="space-y-5">
            <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#050505]">
              Help & Account
            </h1>

            {/* Appearance Toggle */}
            <div className="card-clean flex items-center justify-between gap-4 rounded-[16px] p-4 sm:p-5">
              <div>
                <p className="text-[15px] font-semibold text-[#050505]">Appearance</p>
                <p className="text-[13px] text-[#71717f]">Choose light or dark mode</p>
              </div>
              <div className="flex items-center gap-1 rounded-[10px] border border-[#e6e4ef] bg-[#f2f0f7] p-1">
                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-[8px] px-3 text-[13px] font-semibold transition-colors ${
                    theme === "light"
                      ? "bg-[#3b0a6b] text-white"
                      : "text-[#4a4a57] hover:text-[#050505]"
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" strokeWidth={2} />
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-[8px] px-3 text-[13px] font-semibold transition-colors ${
                    theme === "dark"
                      ? "bg-[#00e5ff] text-[#050505]"
                      : "text-[#4a4a57] hover:text-[#050505]"
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" strokeWidth={2} />
                  Dark
                </button>
              </div>
            </div>

            {/* Direct Contact Cards */}
            <div className="grid gap-3 sm:grid-cols-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="card-interactive flex items-center gap-3.5 rounded-[16px] p-5"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#ecfdf3] text-[#16a34a]">
                  <MessageCircle className="h-5 w-5" strokeWidth={2} />
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-[#050505]">WhatsApp</p>
                  <p className="text-[13px] text-[#4a4a57]">+1 443 443 1135</p>
                </div>
              </a>

              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="card-interactive flex items-center gap-3.5 rounded-[16px] p-5"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#f2ecf9] text-[#3b0a6b]">
                  <Send className="h-5 w-5" strokeWidth={2} />
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-[#050505]">Telegram</p>
                  <p className="text-[13px] text-[#4a4a57]">@risxplugger</p>
                </div>
              </a>
            </div>

            {/* Quick FAQ */}
            <div className="card-clean divide-y divide-[#efedf6] overflow-hidden rounded-[16px]">
              {QUICK_FAQS.map((item, idx) => {
                const open = openFaq === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-[14px] font-semibold text-[#050505]"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#3b0a6b] transition-transform ${
                          open ? "rotate-180" : ""
                        }`}
                        strokeWidth={2}
                      />
                    </button>
                    {open ? (
                      <p className="px-5 pb-4 text-[14px] leading-6 text-[#4a4a57]">
                        {item.a}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>

            {/* Account Summary */}
            <div className="card-clean flex flex-col justify-between gap-4 rounded-[16px] p-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#3b0a6b] text-white">
                  <UserIcon className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-[#050505]">{user.name}</p>
                  <p className="text-[13px] text-[#71717f]">{user.email}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {user.role === "ADMIN" ? (
                  <Link
                    href="/admin"
                    className="btn-brand inline-flex h-10 items-center gap-1.5 rounded-[10px] px-4 text-[13px] font-semibold"
                  >
                    <Shield className="h-4 w-4 text-[#00e5ff]" strokeWidth={2} />
                    Open Admin
                  </Link>
                ) : null}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-outline inline-flex h-10 items-center gap-1.5 rounded-[10px] px-4 text-[13px] font-semibold"
                >
                  <LogOut className="h-4 w-4" strokeWidth={1.8} />
                  Sign out
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </main>

      {/* Sticky Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e6e4ef] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        <div className="grid h-16 grid-cols-4">
          {NAV_TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`relative flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                  active ? "text-[#3b0a6b]" : "text-[#71717f]"
                }`}
              >
                <span className="relative">
                  <Icon className="h-5 w-5" strokeWidth={active ? 2.2 : 1.7} />
                  {item.badge ? (
                    <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#3b0a6b] px-1 text-[10px] font-bold text-white tabular-nums">
                      {item.badge}
                    </span>
                  ) : null}
                </span>
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>

      <OrderModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
        onOrderCreated={() => {
          void loadOrders();
          setTab("orders");
        }}
      />
    </div>
  );
}
