import Link from "next/link";
import { BrandMark } from "./BrandMark";

export function Footer() {
  return (
    <footer className="border-t border-[#e6e4ef] bg-white">
      <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 px-5 py-10 sm:flex-row sm:items-center lg:px-8">
        <div className="space-y-2">
          <BrandMark href="/" size="sm" />
          <p className="text-[13px] text-[#71717f]">
            Simple, secure social media account support and digital services.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-[14px] font-medium text-[#4a4a57]">
          <Link href="/#services" className="hover:text-[#3b0a6b]">
            Services
          </Link>
          <Link href="/#how-it-works" className="hover:text-[#3b0a6b]">
            How it works
          </Link>
          <Link href="/orders" className="hover:text-[#3b0a6b]">
            My Orders
          </Link>
          <Link href="/admin" className="hover:text-[#3b0a6b]">
            Admin
          </Link>
          <span className="text-[13px] font-normal text-[#71717f]">
            © 2026 RISX Portal
          </span>
        </div>
      </div>
    </footer>
  );
}
