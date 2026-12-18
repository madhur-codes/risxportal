"use client";

import { ArrowRight, Package } from "lucide-react";
import Link from "next/link";
import { useAuth } from "./AuthProvider";

export function HeroActions() {
  const { user, openAuthModal } = useAuth();

  return (
    <div className="fade-up-2 mt-8 flex flex-wrap items-center gap-3">
      <Link
        href="#services"
        className="btn-brand group inline-flex h-12 items-center gap-2 rounded-[10px] px-6 text-[15px] font-semibold"
      >
        Browse Services
        <ArrowRight
          className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
          strokeWidth={2}
        />
      </Link>

      {user ? (
        <Link
          href="/orders"
          className="btn-outline inline-flex h-12 items-center gap-2 rounded-[10px] px-6 text-[15px] font-semibold"
        >
          <Package className="h-4 w-4 text-[#3b0a6b]" strokeWidth={1.8} />
          My Orders
        </Link>
      ) : (
        <button
          type="button"
          onClick={() => openAuthModal("login")}
          className="btn-outline inline-flex h-12 items-center rounded-[10px] px-6 text-[15px] font-semibold"
        >
          Login / Track Order
        </button>
      )}
    </div>
  );
}
