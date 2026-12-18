"use client";

import { ChevronDown, LogOut, Menu, Package, Shield, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthProvider";
import { BrandMark } from "./BrandMark";
import { useToast } from "./ToastProvider";

const NAV_LINKS = [
  { href: "/#services", label: "Services" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#faq", label: "FAQ" },
  { href: "/#contact", label: "Contact" },
];

export function Navbar() {
  const { user, logout, openAuthModal } = useAuth();
  const { notify } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  async function handleLogout() {
    await logout();
    setProfileOpen(false);
    setMenuOpen(false);
    notify("Signed out.", "info");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#e6e4ef] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-5 lg:px-8">
        <BrandMark href="/" />

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[14px] font-medium text-[#4a4a57] transition-colors duration-150 hover:text-[#3b0a6b]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((open) => !open)}
                className="btn-outline inline-flex h-10 items-center gap-2 rounded-[10px] px-3 text-[14px] font-medium"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f2ecf9] text-[12px] font-semibold text-[#3b0a6b]">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[120px] truncate">{user.name}</span>
                <ChevronDown className="h-4 w-4 text-[#71717f]" strokeWidth={1.7} />
              </button>

              {profileOpen ? (
                <div className="sheet-in absolute right-0 mt-2 w-56 overflow-hidden rounded-[12px] border border-[#e6e4ef] bg-white p-1.5 shadow-[0_12px_32px_rgba(5,5,5,0.1)]">
                  <div className="border-b border-[#efedf6] px-3 py-2">
                    <p className="truncate text-[13px] font-semibold text-[#050505]">
                      {user.name}
                    </p>
                    <p className="truncate text-[12px] text-[#71717f]">{user.email}</p>
                  </div>
                  <div className="mt-1 flex flex-col gap-0.5">
                    <Link
                      href="/orders"
                      onClick={() => setProfileOpen(false)}
                      className="flex h-9 items-center gap-2.5 rounded-[8px] px-3 text-[13px] font-medium text-[#050505] hover:bg-[#f2f0f7]"
                    >
                      <Package className="h-4 w-4 text-[#71717f]" strokeWidth={1.7} />
                      My Orders
                    </Link>
                    {user.role === "ADMIN" ? (
                      <Link
                        href="/admin"
                        onClick={() => setProfileOpen(false)}
                        className="flex h-9 items-center gap-2.5 rounded-[8px] px-3 text-[13px] font-medium text-[#3b0a6b] hover:bg-[#f2ecf9]"
                      >
                        <Shield className="h-4 w-4 text-[#3b0a6b]" strokeWidth={1.7} />
                        Admin Panel
                      </Link>
                    ) : null}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex h-9 w-full items-center gap-2.5 rounded-[8px] px-3 text-left text-[13px] font-medium text-[#4a4a57] hover:bg-[#f2f0f7] hover:text-[#050505]"
                    >
                      <LogOut className="h-4 w-4 text-[#71717f]" strokeWidth={1.7} />
                      Sign out
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="px-3 text-[14px] font-medium text-[#4a4a57] transition-colors duration-150 hover:text-[#050505]"
            >
              Sign in
            </button>
          )}

          <Link
            href="/#services"
            className="btn-brand inline-flex h-10 items-center justify-center rounded-[10px] px-4 text-[14px] font-medium"
          >
            Order a Service
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="btn-outline inline-flex h-10 w-10 items-center justify-center rounded-[10px] md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" strokeWidth={1.7} /> : <Menu className="h-5 w-5" strokeWidth={1.7} />}
        </button>
      </div>

      {menuOpen ? (
        <div className="sheet-in border-t border-[#e6e4ef] bg-white px-5 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex h-11 items-center rounded-[8px] px-3 text-[15px] font-medium text-[#050505] hover:bg-[#f2f0f7]"
              >
                {link.label}
              </Link>
            ))}
            <div className="my-2 h-px bg-[#efedf6]" />
            {user ? (
              <>
                <Link
                  href="/orders"
                  onClick={() => setMenuOpen(false)}
                  className="flex h-11 items-center gap-2.5 rounded-[8px] px-3 text-[15px] font-medium text-[#050505] hover:bg-[#f2f0f7]"
                >
                  <Package className="h-4 w-4 text-[#71717f]" strokeWidth={1.7} />
                  My Orders
                </Link>
                {user.role === "ADMIN" ? (
                  <Link
                    href="/admin"
                    onClick={() => setMenuOpen(false)}
                    className="flex h-11 items-center gap-2.5 rounded-[8px] px-3 text-[15px] font-medium text-[#3b0a6b] hover:bg-[#f2ecf9]"
                  >
                    <Shield className="h-4 w-4 text-[#3b0a6b]" strokeWidth={1.7} />
                    Admin Panel
                  </Link>
                ) : null}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex h-11 items-center gap-2.5 rounded-[8px] px-3 text-left text-[15px] font-medium text-[#4a4a57] hover:bg-[#f2f0f7]"
                >
                  <LogOut className="h-4 w-4 text-[#71717f]" strokeWidth={1.7} />
                  Sign out
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    openAuthModal("login");
                  }}
                  className="btn-outline flex h-11 items-center justify-center rounded-[10px] text-[14px] font-semibold"
                >
                  Sign in
                </button>
                <Link
                  href="/#services"
                  onClick={() => setMenuOpen(false)}
                  className="btn-brand flex h-11 items-center justify-center rounded-[10px] text-[14px] font-semibold"
                >
                  Order a Service
                </Link>
              </div>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
