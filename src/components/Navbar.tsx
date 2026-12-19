"use client";

import { ArrowLeft, LogOut, Shield } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";
import { BrandMark } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";
import { useToast } from "./ToastProvider";

export function Navbar() {
  const router = useRouter();
  const { user, logout, openAuthModal } = useAuth();
  const { notify } = useToast();

  async function handleLogout() {
    await logout();
    notify("Signed out.", "info");
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#e6e4ef] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1040px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            aria-label="Back to home"
            className="btn-outline inline-flex h-9 w-9 items-center justify-center rounded-[10px]"
          >
            <ArrowLeft className="h-4 w-4 text-[#4a4a57]" strokeWidth={2} />
          </Link>
          <BrandMark href="/" size="sm" />
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {user ? (
            <>
              {user.role === "ADMIN" ? (
                <Link
                  href="/admin"
                  className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#f2ecf9] px-3 text-[13px] font-semibold text-[#3b0a6b]"
                >
                  <Shield className="h-3.5 w-3.5" strokeWidth={2} />
                  <span className="hidden sm:inline">Admin</span>
                </Link>
              ) : null}
              <button
                type="button"
                onClick={handleLogout}
                className="btn-outline inline-flex h-9 items-center gap-1.5 rounded-[10px] px-3 text-[13px] font-medium"
              >
                <LogOut className="h-3.5 w-3.5 text-[#71717f]" strokeWidth={1.8} />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="btn-brand inline-flex h-9 items-center rounded-[10px] px-4 text-[13px] font-semibold"
            >
              Sign in
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
