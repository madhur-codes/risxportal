"use client";

import { Loader2, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "./AuthProvider";
import { useToast } from "./ToastProvider";

export function AuthModal() {
  const { authModalOpen, authModalMode, openAuthModal, closeAuthModal, setUser } = useAuth();
  const { notify } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setError(null);
  }, [authModalMode, authModalOpen]);

  useEffect(() => {
    if (!authModalOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeAuthModal();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) return null;

  const isRegister = authModalMode === "register";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
      const payload = isRegister ? { name, email, password } : { email, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Authentication failed.");
        return;
      }

      setUser(data.user);
      setName("");
      setEmail("");
      setPassword("");
      closeAuthModal();
      notify(isRegister ? "Account created." : "Welcome back!", "success");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#050505]/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAuthModal();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="sheet-in relative w-full max-w-[420px] rounded-t-[24px] border border-[#e6e4ef] bg-white p-6 pb-[calc(24px+env(safe-area-inset-bottom))] shadow-[0_24px_60px_rgba(5,5,5,0.2)] sm:rounded-[20px] sm:p-7"
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#e5e3ee] sm:hidden" aria-hidden="true" />

        <button
          type="button"
          onClick={closeAuthModal}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-[#71717f] hover:bg-[#f2f0f7] hover:text-[#050505]"
        >
          <X className="h-4 w-4" strokeWidth={2} />
        </button>

        <div className="mb-5 pr-8">
          <h2
            id="auth-modal-title"
            className="text-[22px] font-bold tracking-[-0.02em] text-[#050505]"
          >
            {isRegister ? "Create account" : "Sign in"}
          </h2>
          <p className="mt-1 text-[14px] text-[#4a4a57]">
            {isRegister
              ? "Takes a few seconds — no OTP needed."
              : "Access services, orders, and support."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister ? (
            <div>
              <label
                htmlFor="modal-name"
                className="mb-1.5 block text-[13px] font-medium text-[#050505]"
              >
                Full name
              </label>
              <input
                id="modal-name"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="h-12 w-full rounded-[12px] border border-[#dad6e6] bg-[#f8f8fb] px-3.5 text-[15px] text-[#050505] placeholder:text-[#71717f] focus:border-[#3b0a6b] focus:bg-white sm:text-[14px]"
              />
            </div>
          ) : null}

          <div>
            <label
              htmlFor="modal-email"
              className="mb-1.5 block text-[13px] font-medium text-[#050505]"
            >
              Email
            </label>
            <input
              id="modal-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-12 w-full rounded-[12px] border border-[#dad6e6] bg-[#f8f8fb] px-3.5 text-[15px] text-[#050505] placeholder:text-[#71717f] focus:border-[#3b0a6b] focus:bg-white sm:text-[14px]"
            />
          </div>

          <div>
            <label
              htmlFor="modal-password"
              className="mb-1.5 block text-[13px] font-medium text-[#050505]"
            >
              Password
            </label>
            <input
              id="modal-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isRegister ? "Minimum 6 characters" : "Enter password"}
              className="h-12 w-full rounded-[12px] border border-[#dad6e6] bg-[#f8f8fb] px-3.5 text-[15px] text-[#050505] placeholder:text-[#71717f] focus:border-[#3b0a6b] focus:bg-white sm:text-[14px]"
            />
          </div>

          {error ? (
            <p className="rounded-[10px] border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-[13px] font-medium text-[#b91c1c]">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="btn-brand inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px] text-[15px] font-semibold disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                {isRegister ? "Creating..." : "Signing in..."}
              </>
            ) : isRegister ? (
              "Create Account"
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        <p className="mt-5 text-center text-[13px] text-[#4a4a57]">
          {isRegister ? "Already have an account?" : "New here?"}{" "}
          <button
            type="button"
            onClick={() => openAuthModal(isRegister ? "login" : "register")}
            className="font-semibold text-[#3b0a6b] hover:underline"
          >
            {isRegister ? "Sign in" : "Create account"}
          </button>
        </p>
      </div>
    </div>
  );
}
