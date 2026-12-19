"use client";

import {
  ArrowLeft,
  CreditCard,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { BrandMark } from "@/components/BrandMark";
import { ServiceEditorModal } from "@/components/ServiceEditorModal";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/StatusBadge";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useToast } from "@/components/ToastProvider";
import type {
  DashboardStats,
  OrderDTO,
  OrderStatus,
  PaymentDTO,
  ServiceDTO,
  UserDTO,
} from "@/lib/types";
import { formatDateShort, formatINR } from "@/lib/validators";

type SectionKey = "overview" | "orders" | "services" | "users" | "payments";

const NAV_ITEMS: Array<{
  key: SectionKey;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "orders", label: "Orders", icon: Package },
  { key: "services", label: "Services", icon: Layers },
  { key: "users", label: "Users", icon: Users },
  { key: "payments", label: "Payments", icon: CreditCard },
];

const ORDER_STATUSES: OrderStatus[] = [
  "PENDING",
  "PROCESSING",
  "COMPLETED",
  "CANCELLED",
];

export default function AdminPage() {
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();
  const { notify } = useToast();

  const [section, setSection] = useState<SectionKey>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [services, setServices] = useState<ServiceDTO[]>([]);
  const [users, setUsers] = useState<UserDTO[]>([]);
  const [payments, setPayments] = useState<PaymentDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [orderQuery, setOrderQuery] = useState("");
  const [orderFilter, setOrderFilter] = useState<"ALL" | OrderStatus>("ALL");
  const [inspectOrder, setInspectOrder] = useState<OrderDTO | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceDTO | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dashRes, ordRes, srvRes, usrRes, payRes] = await Promise.all([
        fetch("/api/admin/dashboard", { cache: "no-store", credentials: "include" }),
        fetch("/api/admin/orders", { cache: "no-store", credentials: "include" }),
        fetch("/api/admin/services", { cache: "no-store", credentials: "include" }),
        fetch("/api/admin/users", { cache: "no-store", credentials: "include" }),
        fetch("/api/admin/payments", { cache: "no-store", credentials: "include" }),
      ]);

      if ([dashRes, ordRes, srvRes, usrRes, payRes].some((r) => r.status === 401 || r.status === 403)) {
        setError("Admin access required.");
        return;
      }

      const [dash, ord, srv, usr, pay] = await Promise.all([
        dashRes.json(),
        ordRes.json(),
        srvRes.json(),
        usrRes.json(),
        payRes.json(),
      ]);

      if (!dashRes.ok) throw new Error(dash.message || "Failed to load dashboard.");

      setStats(dash.statistics ?? null);
      setOrders(Array.isArray(ord.orders) ? ord.orders : []);
      setServices(Array.isArray(srv.services) ? srv.services : []);
      setUsers(Array.isArray(usr.users) ? usr.users : []);
      setPayments(Array.isArray(pay.payments) ? pay.payments : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admin panel.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== "ADMIN") {
      setLoading(false);
      return;
    }
    loadAll();
  }, [authLoading, user, loadAll]);

  async function updateOrderStatus(orderId: number, status: OrderStatus) {
    setUpdatingStatus(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not update order status.");
      notify(`Order updated to ${status.toLowerCase()}.`, "success");
      setInspectOrder(data.order ?? null);
      await loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Status update failed.", "error");
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function toggleServiceActive(service: ServiceDTO) {
    try {
      const res = await fetch(`/api/admin/services/${service.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ active: !service.active }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not update service.");
      notify(
        service.active ? "Service hidden from website." : "Service activated.",
        "success"
      );
      await loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Update failed.", "error");
    }
  }

  async function deleteService(service: ServiceDTO) {
    const confirmed = window.confirm(
      `Delete "${service.name}"? Services with orders must be hidden instead.`
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/admin/services/${service.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not delete service.");
      notify("Service deleted.", "success");
      await loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Delete failed.", "error");
    }
  }

  const filteredOrders = useMemo(() => {
    const q = orderQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (orderFilter !== "ALL" && order.status !== orderFilter) return false;
      if (!q) return true;
      return (
        order.orderNumber.toLowerCase().includes(q) ||
        (order.user?.name || "").toLowerCase().includes(q) ||
        (order.user?.email || "").toLowerCase().includes(q) ||
        (order.service?.name || "").toLowerCase().includes(q)
      );
    });
  }, [orders, orderFilter, orderQuery]);

  if (!authLoading && (!user || user.role !== "ADMIN")) {
    return (
      <div className="hero-soft-bg flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <div className="card-clean w-full max-w-[440px] rounded-[20px] p-8 sm:p-10">
          <div className="flex justify-center">
            <BrandMark href="/" suffix="Admin" />
          </div>
          <h1 className="mt-6 text-[24px] font-bold tracking-[-0.02em] text-[#050505]">
            Admin sign-in required
          </h1>
          <p className="mt-2 text-[14px] leading-6 text-[#4a4a57]">
            Sign in with an administrator account to manage orders, services, customer forms, users, and payments.
          </p>
          <div className="mt-7 grid grid-cols-2 gap-3">
            <Link
              href="/login"
              className="btn-brand inline-flex h-11 items-center justify-center rounded-[10px] text-[14px] font-semibold"
            >
              Sign In
            </Link>
            <Link
              href="/"
              className="btn-outline inline-flex h-11 items-center justify-center rounded-[10px] text-[14px] font-semibold"
            >
              Back Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalOrderCount = stats?.totalOrders ?? 0;
  const activeQueue = (stats?.pendingOrders ?? 0) + (stats?.processingOrders ?? 0);

  return (
    <div className="flex min-h-screen bg-[#f8f8fb] text-[#050505]">
      {sidebarOpen ? (
        <div
          className="fixed inset-0 z-40 bg-[#050505]/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      {/* Clean White Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-[#e6e4ef] bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#e6e4ef] px-4">
          <BrandMark href="/" suffix="Admin" size="sm" />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-[6px] p-1 text-[#71717f] hover:text-[#050505] lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>

        <nav className="flex-1 p-3">
          <p className="mb-2 px-3 text-[12px] font-semibold text-[#71717f]">
            Manage
          </p>
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = section === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setSection(item.key);
                    setSidebarOpen(false);
                  }}
                  className={`flex h-10 w-full items-center gap-2.5 rounded-[10px] px-3 text-[14px] font-medium transition-colors duration-150 ${
                    active
                      ? "bg-[#3b0a6b] text-white"
                      : "text-[#4a4a57] hover:bg-[#f2f0f7] hover:text-[#050505]"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? "text-[#00e5ff]" : "text-[#71717f]"
                    }`}
                    strokeWidth={1.8}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <div className="space-y-1 border-t border-[#e6e4ef] p-3">
          <Link
            href="/"
            className="flex h-10 items-center gap-2.5 rounded-[10px] px-3 text-[14px] font-medium text-[#4a4a57] hover:bg-[#f2f0f7] hover:text-[#050505]"
          >
            <ArrowLeft className="h-4 w-4 text-[#71717f]" strokeWidth={1.8} />
            View Website
          </Link>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push("/");
            }}
            className="flex h-10 w-full items-center gap-2.5 rounded-[10px] px-3 text-[14px] font-medium text-[#4a4a57] hover:bg-[#f2f0f7] hover:text-[#050505]"
          >
            <LogOut className="h-4 w-4 text-[#71717f]" strokeWidth={1.8} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#e6e4ef] bg-white/95 px-6 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="rounded-[8px] p-1.5 text-[#4a4a57] hover:bg-[#f2f0f7] lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.8} />
            </button>
            <h1 className="text-[18px] font-bold capitalize text-[#050505]">
              {section}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              type="button"
              onClick={loadAll}
              className="btn-outline inline-flex h-9 items-center gap-1.5 rounded-[8px] px-3 text-[13px] font-medium"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#3b0a6b]" strokeWidth={1.8} />
              Refresh
            </button>
            <span className="hidden text-[13px] font-medium text-[#4a4a57] sm:inline">
              {user?.name}
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1360px] flex-1 p-6 lg:p-8">
          {loading || authLoading ? (
            <div className="flex h-64 items-center justify-center gap-2 text-[14px] text-[#4a4a57]">
              <Loader2 className="h-4 w-4 animate-spin text-[#3b0a6b]" strokeWidth={2} />
              Loading admin data...
            </div>
          ) : error ? (
            <div className="card-clean rounded-[14px] p-6">
              <p className="text-[14px] font-medium text-[#b91c1c]">{error}</p>
              <button
                type="button"
                onClick={loadAll}
                className="btn-outline mt-4 h-9 rounded-[8px] px-4 text-[13px] font-medium"
              >
                Retry
              </button>
            </div>
          ) : null}

          {!loading && !authLoading && !error && section === "overview" ? (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard label="Total Users" value={String(stats?.totalUsers ?? 0)} />
                <StatCard label="Total Orders" value={String(totalOrderCount)} />
                <StatCard
                  label="Active Orders"
                  value={String(activeQueue)}
                  meta={`${stats?.processingOrders ?? 0} in progress`}
                />
                <StatCard
                  label="Paid Revenue"
                  value={formatINR(stats?.totalRevenue ?? 0)}
                  accent
                />
              </div>

              <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
                <div className="card-clean overflow-hidden rounded-[16px]">
                  <div className="flex items-center justify-between border-b border-[#efedf6] px-5 py-4">
                    <h2 className="text-[15px] font-semibold text-[#050505]">
                      Recent Orders
                    </h2>
                    <button
                      type="button"
                      onClick={() => setSection("orders")}
                      className="text-[13px] font-medium text-[#3b0a6b] hover:underline"
                    >
                      View all
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[13px]">
                      <thead className="bg-[#faf9fd] text-[12px] font-medium text-[#71717f]">
                        <tr>
                          <th className="px-5 py-3">Order ID</th>
                          <th className="px-5 py-3">Service</th>
                          <th className="px-5 py-3">Status</th>
                          <th className="px-5 py-3 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#efedf6]">
                        {orders.slice(0, 6).map((order) => (
                          <tr
                            key={order.id}
                            onClick={() => setInspectOrder(order)}
                            className="cursor-pointer transition-colors duration-150 hover:bg-[#faf9fd]"
                          >
                            <td className="px-5 py-3 font-mono text-[12px] font-semibold text-[#3b0a6b]">
                              {order.orderNumber}
                            </td>
                            <td className="px-5 py-3 font-medium text-[#050505]">
                              {order.service?.name || "—"}
                            </td>
                            <td className="px-5 py-3">
                              <OrderStatusBadge status={order.status} />
                            </td>
                            <td className="px-5 py-3 text-right font-mono font-semibold text-[#050505] tabular-nums">
                              {formatINR(order.totalAmount)}
                            </td>
                          </tr>
                        ))}
                        {orders.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="px-5 py-10 text-center text-[#71717f]">
                              No orders yet
                            </td>
                          </tr>
                        ) : null}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="card-clean rounded-[16px] p-5">
                  <h2 className="text-[15px] font-semibold text-[#050505]">
                    Order Summary
                  </h2>
                  <p className="mt-0.5 text-[13px] text-[#71717f]">
                    {totalOrderCount} total orders
                  </p>

                  <div className="mt-5 flex h-2.5 overflow-hidden rounded-full bg-[#f2f0f7]">
                    {totalOrderCount > 0 ? (
                      <>
                        <div
                          className="bg-[#f59e0b]"
                          style={{
                            width: `${((stats?.pendingOrders ?? 0) / totalOrderCount) * 100}%`,
                          }}
                        />
                        <div
                          className="bg-[#3b0a6b]"
                          style={{
                            width: `${((stats?.processingOrders ?? 0) / totalOrderCount) * 100}%`,
                          }}
                        />
                        <div
                          className="bg-[#16a34a]"
                          style={{
                            width: `${((stats?.completedOrders ?? 0) / totalOrderCount) * 100}%`,
                          }}
                        />
                        <div
                          className="bg-[#dc2626]"
                          style={{
                            width: `${((stats?.cancelledOrders ?? 0) / totalOrderCount) * 100}%`,
                          }}
                        />
                      </>
                    ) : null}
                  </div>

                  <div className="mt-5 divide-y divide-[#efedf6]">
                    {[
                      { label: "Pending", count: stats?.pendingOrders ?? 0, dot: "bg-[#f59e0b]" },
                      { label: "In Progress", count: stats?.processingOrders ?? 0, dot: "bg-[#3b0a6b]" },
                      { label: "Completed", count: stats?.completedOrders ?? 0, dot: "bg-[#16a34a]" },
                      { label: "Cancelled", count: stats?.cancelledOrders ?? 0, dot: "bg-[#dc2626]" },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center justify-between py-2.5 text-[14px]">
                        <span className="inline-flex items-center gap-2 text-[#4a4a57]">
                          <span className={`h-2 w-2 rounded-full ${row.dot}`} />
                          {row.label}
                        </span>
                        <span className="font-mono font-semibold text-[#050505] tabular-nums">
                          {row.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {!loading && !authLoading && !error && section === "orders" ? (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full max-w-[320px]">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717f]"
                    strokeWidth={1.8}
                  />
                  <input
                    type="search"
                    value={orderQuery}
                    onChange={(e) => setOrderQuery(e.target.value)}
                    placeholder="Search orders..."
                    className="h-10 w-full rounded-[10px] border border-[#dad6e6] bg-white pl-9 pr-3 text-[14px] text-[#050505] placeholder:text-[#71717f] focus:border-[#3b0a6b]"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(["ALL", ...ORDER_STATUSES] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setOrderFilter(st)}
                      className={`h-9 rounded-full px-3.5 text-[13px] font-medium capitalize ${
                        orderFilter === st
                          ? "bg-[#3b0a6b] text-white"
                          : "border border-[#e0ddec] bg-white text-[#4a4a57] hover:text-[#050505]"
                      }`}
                    >
                      {st === "PROCESSING" ? "In Progress" : st.toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="card-clean overflow-hidden rounded-[16px]">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead className="bg-[#faf9fd] text-[12px] font-medium text-[#71717f]">
                      <tr>
                        <th className="px-4 py-3">Order ID</th>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Service</th>
                        <th className="px-4 py-3">Qty</th>
                        <th className="px-4 py-3">Payment</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#efedf6]">
                      {filteredOrders.map((order) => (
                        <tr
                          key={order.id}
                          onClick={() => setInspectOrder(order)}
                          className="cursor-pointer transition-colors duration-150 hover:bg-[#faf9fd]"
                        >
                          <td className="px-4 py-3 font-mono text-[12px] font-semibold text-[#3b0a6b]">
                            {order.orderNumber}
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-medium text-[#050505]">{order.user?.name || "—"}</p>
                            <p className="text-[12px] text-[#71717f]">{order.user?.email || ""}</p>
                          </td>
                          <td className="px-4 py-3 text-[#050505]">
                            {order.service?.name || "—"}
                          </td>
                          <td className="px-4 py-3 font-mono text-[#4a4a57] tabular-nums">
                            {order.quantity}
                          </td>
                          <td className="px-4 py-3">
                            <PaymentStatusBadge status={order.payment?.status ?? "PENDING"} />
                          </td>
                          <td className="px-4 py-3">
                            <OrderStatusBadge status={order.status} />
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-semibold text-[#050505] tabular-nums">
                            {formatINR(order.totalAmount)}
                          </td>
                        </tr>
                      ))}
                      {filteredOrders.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-4 py-10 text-center text-[#71717f]">
                            No orders found
                          </td>
                        </tr>
                      ) : null}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : null}

          {!loading && !authLoading && !error && section === "services" ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <p className="text-[14px] text-[#4a4a57]">
                  Manage service pricing and customer form fields.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEditingService(null);
                    setEditorOpen(true);
                  }}
                  className="btn-brand inline-flex h-10 items-center gap-1.5 rounded-[10px] px-4 text-[14px] font-semibold"
                >
                  <Plus className="h-4 w-4" strokeWidth={2} />
                  Add Service
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {services.map((service) => {
                  const fieldCount =
                    service.formSchema && service.formSchema.length > 0
                      ? service.formSchema.length
                      : 4;
                  return (
                    <div
                      key={service.id}
                      className="card-clean flex flex-col justify-between rounded-[16px] p-5"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="text-[16px] font-semibold text-[#050505]">
                            {service.name}
                          </h3>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              service.active
                                ? "bg-[#ecfdf3] text-[#166534]"
                                : "bg-[#f4f4f6] text-[#4a4a57]"
                            }`}
                          >
                            {service.active ? "Active" : "Hidden"}
                          </span>
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-[14px] leading-5 text-[#4a4a57]">
                          {service.description || "No description"}
                        </p>
                        <div className="mt-4 flex items-center justify-between text-[13px]">
                          <span className="font-mono text-[18px] font-bold text-[#050505] tabular-nums">
                            {formatINR(service.price)}
                          </span>
                          <span className="text-[#71717f]">{fieldCount} form fields</span>
                        </div>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-[#efedf6] pt-3.5">
                        <button
                          type="button"
                          onClick={() => toggleServiceActive(service)}
                          className="text-[13px] font-medium text-[#3b0a6b] hover:underline"
                        >
                          {service.active ? "Hide" : "Show"}
                        </button>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingService(service);
                              setEditorOpen(true);
                            }}
                            className="btn-outline inline-flex h-8 items-center gap-1.5 rounded-[8px] px-3 text-[12px] font-medium"
                          >
                            <Pencil className="h-3.5 w-3.5" strokeWidth={1.8} />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteService(service)}
                            aria-label={`Delete ${service.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#e5e3ee] text-[#71717f] hover:border-[#fecaca] hover:bg-[#fef2f2] hover:text-[#dc2626]"
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {services.length === 0 ? (
                  <div className="card-clean rounded-[16px] p-10 text-center text-[14px] text-[#71717f] md:col-span-2 xl:col-span-3">
                    No services created yet
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}

          {!loading && !authLoading && !error && section === "users" ? (
            <div className="card-clean overflow-hidden rounded-[16px]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px]">
                  <thead className="bg-[#faf9fd] text-[12px] font-medium text-[#71717f]">
                    <tr>
                      <th className="px-4 py-3">ID</th>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3 text-right">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#efedf6]">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="px-4 py-3 font-mono text-[12px] text-[#71717f]">
                          #{u.id}
                        </td>
                        <td className="px-4 py-3 font-medium text-[#050505]">{u.name}</td>
                        <td className="px-4 py-3 text-[#4a4a57]">{u.email}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              u.role === "ADMIN"
                                ? "bg-[#f2ecf9] text-[#3b0a6b]"
                                : "bg-[#f4f4f6] text-[#4a4a57]"
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right text-[#71717f]">
                          {formatDateShort(u.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {!loading && !authLoading && !error && section === "payments" ? (
            <div className="card-clean overflow-hidden rounded-[16px]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px]">
                  <thead className="bg-[#faf9fd] text-[12px] font-medium text-[#71717f]">
                    <tr>
                      <th className="px-4 py-3">Order ID</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Provider</th>
                      <th className="px-4 py-3">Transaction</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Amount</th>
                      <th className="px-4 py-3 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#efedf6]">
                    {payments.map((p) => (
                      <tr key={p.id}>
                        <td className="px-4 py-3 font-mono text-[12px] font-semibold text-[#3b0a6b]">
                          {p.order?.orderNumber || `#${p.orderId}`}
                        </td>
                        <td className="px-4 py-3 font-medium text-[#050505]">
                          {p.order?.user?.name || "—"}
                        </td>
                        <td className="px-4 py-3 text-[#4a4a57]">
                          {p.provider || "RAZORPAY"}
                        </td>
                        <td className="px-4 py-3 font-mono text-[12px] text-[#71717f]">
                          {p.transactionId || "—"}
                        </td>
                        <td className="px-4 py-3">
                          <PaymentStatusBadge status={p.status} />
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-[#050505] tabular-nums">
                          {formatINR(p.amount)}
                        </td>
                        <td className="px-4 py-3 text-right text-[#71717f]">
                          {formatDateShort(p.createdAt)}
                        </td>
                      </tr>
                    ))}
                    {payments.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-10 text-center text-[#71717f]">
                          No payments recorded yet
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}
        </main>
      </div>

      {/* Inspect / Update Order Modal */}
      {inspectOrder ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050505]/50 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setInspectOrder(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="sheet-in relative w-full max-w-[480px] rounded-[18px] border border-[#e6e4ef] bg-white p-6 shadow-[0_24px_60px_rgba(5,5,5,0.18)]"
          >
            <button
              type="button"
              onClick={() => setInspectOrder(null)}
              aria-label="Close"
              className="absolute right-4 top-4 rounded-[8px] p-1.5 text-[#71717f] hover:bg-[#f2f0f7] hover:text-[#050505]"
            >
              <X className="h-4 w-4" strokeWidth={1.8} />
            </button>

            <span className="font-mono text-[12px] font-semibold text-[#3b0a6b]">
              {inspectOrder.orderNumber}
            </span>
            <h2 className="mt-1 text-[20px] font-bold text-[#050505]">
              {inspectOrder.service?.name || "Order details"}
            </h2>
            <p className="mt-0.5 text-[13px] text-[#4a4a57]">
              {inspectOrder.user?.name} · {inspectOrder.user?.email}
            </p>

            <div className="mt-4 flex items-center justify-between rounded-[12px] border border-[#e6e4ef] bg-[#f8f8fb] px-4 py-3">
              <PaymentStatusBadge status={inspectOrder.payment?.status ?? "PENDING"} />
              <span className="font-mono text-[16px] font-bold text-[#050505] tabular-nums">
                {formatINR(inspectOrder.totalAmount)}
              </span>
            </div>

            {inspectOrder.customerDetails &&
            typeof inspectOrder.customerDetails === "object" ? (
              <dl className="mt-4 space-y-2.5 rounded-[12px] border border-[#e6e4ef] bg-[#faf9fd] p-4">
                {Object.entries(inspectOrder.customerDetails).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 text-[13px]">
                    <dt className="text-[#71717f]">{k}</dt>
                    <dd className="break-all text-right font-medium text-[#050505]">
                      {String(v ?? "—")}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}

            <div className="mt-5">
              <p className="mb-2 text-[13px] font-medium text-[#4a4a57]">
                Update order status
              </p>
              <div className="grid grid-cols-2 gap-2">
                {ORDER_STATUSES.map((st) => {
                  const current = inspectOrder.status === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      disabled={updatingStatus || current}
                      onClick={() => updateOrderStatus(inspectOrder.id, st)}
                      className={`h-10 rounded-[10px] border text-[13px] font-semibold capitalize transition-colors duration-150 disabled:cursor-default ${
                        current
                          ? "border-[#3b0a6b] bg-[#3b0a6b] text-white"
                          : "border-[#dad6e6] bg-white text-[#050505] hover:bg-[#f2ecf9]"
                      }`}
                    >
                      {st === "PROCESSING" ? "In Progress" : st.toLowerCase()}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <ServiceEditorModal
        open={editorOpen}
        service={editingService}
        onClose={() => setEditorOpen(false)}
        onSaved={() => {
          notify(editingService ? "Service updated." : "Service created.", "success");
          void loadAll();
        }}
      />
    </div>
  );
}

function StatCard({
  label,
  value,
  meta,
  accent = false,
}: {
  label: string;
  value: string;
  meta?: string;
  accent?: boolean;
}) {
  return (
    <div className="card-clean rounded-[16px] p-5">
      <p className="text-[13px] font-medium text-[#71717f]">{label}</p>
      <p
        className={`mt-2 font-mono text-[28px] font-bold leading-none tabular-nums ${
          accent ? "text-[#3b0a6b]" : "text-[#050505]"
        }`}
      >
        {value}
      </p>
      {meta ? <p className="mt-2 text-[12px] text-[#71717f]">{meta}</p> : null}
    </div>
  );
}
