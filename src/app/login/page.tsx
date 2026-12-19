"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/AuthProvider";
import { BrandMark } from "@/components/BrandMark";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useToast } from "@/components/ToastProvider";

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const { notify } = useToast();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === "register";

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
      notify(isRegister ? "Account created." : "Welcome back!", "success");
      router.push(data.user?.role === "ADMIN" ? "/admin" : "/");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-[#f8f8fb] lg:grid-cols-2">
      {/* Left Brand Column */}
      <div className="dark-brand-band hidden flex-col justify-between p-12 text-white lg:flex">
        <BrandMark href="/" inverted />

        <div className="max-w-[28rem]">
          <h1 className="text-[38px] font-bold leading-[1.15] tracking-[-0.025em] text-white">
            Manage all your digital service orders easily
          </h1>
          <p className="mt-4 text-[16px] leading-7 text-white/75">
            One simple account to order services, pay safely with Razorpay, and check order progress anytime.
          </p>

          <ul className="mt-8 space-y-3 text-[14px] text-white/90">
            {[
              "Quick signup — no long forms",
              "Safe Razorpay payments (UPI, Cards, NetBanking)",
              "Live order updates inside My Orders",
            ].map((point) => (
              <li key={point} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#00e5ff]" strokeWidth={2} />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-[13px] text-white/55">© 2026 RISX Portal</p>
      </div>

      {/* Right Clean Form */}
      <div className="relative flex flex-col items-center justify-center px-6 py-12">
        <div className="absolute right-5 top-5">
          <ThemeToggle />
        </div>
        <div className="mb-8 lg:hidden">
          <BrandMark href="/" />
        </div>

        <div className="card-clean w-full max-w-[420px] rounded-[20px] p-7 sm:p-8">
          <h2 className="text-[24px] font-bold tracking-[-0.02em] text-[#050505]">
            {isRegister ? "Create an account" : "Sign in"}
          </h2>
          <p className="mt-1.5 text-[14px] text-[#4a4a57]">
            {isRegister
              ? "Register in seconds to place and track orders."
              : "Enter your email and password to continue."}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isRegister ? (
              <div>
                <label
                  htmlFor="name"
                  className="mb-1.5 block text-[13px] font-medium text-[#050505]"
                >
                  Full name
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="h-11 w-full rounded-[10px] border border-[#dad6e6] bg-[#f8f8fb] px-3.5 text-[14px] text-[#050505] placeholder:text-[#71717f] focus:border-[#3b0a6b] focus:bg-white"
                />
              </div>
            ) : null}

            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-[13px] font-medium text-[#050505]"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-11 w-full rounded-[10px] border border-[#dad6e6] bg-[#f8f8fb] px-3.5 text-[14px] text-[#050505] placeholder:text-[#71717f] focus:border-[#3b0a6b] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-[13px] font-medium text-[#050505]"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isRegister ? "Minimum 6 characters" : "Enter your password"}
                className="h-11 w-full rounded-[10px] border border-[#dad6e6] bg-[#f8f8fb] px-3.5 text-[14px] text-[#050505] placeholder:text-[#71717f] focus:border-[#3b0a6b] focus:bg-white"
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
              className="btn-brand inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] text-[15px] font-semibold disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                  {isRegister ? "Creating account..." : "Signing in..."}
                </>
              ) : isRegister ? (
                "Create Account"
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-[13px] text-[#4a4a57]">
            {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
            <button
              type="button"
              onClick={() => {
                setError(null);
                setMode(isRegister ? "login" : "register");
              }}
              className="font-semibold text-[#3b0a6b] hover:underline"
            >
              {isRegister ? "Sign in" : "Create one"}
            </button>
          </p>
        </div>

        <Link
          href="/"
          className="mt-6 text-[13px] font-medium text-[#4a4a57] hover:text-[#3b0a6b]"
        >
          ← Back to home
        </Link>
      </div>
    </div>
  );
}
