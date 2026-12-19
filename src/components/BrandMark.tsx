import Link from "next/link";

interface BrandMarkProps {
  href?: string;
  suffix?: string;
  size?: "sm" | "md";
  inverted?: boolean;
}

export function BrandMark({
  href = "/",
  suffix = "Portal",
  size = "md",
  inverted = false,
}: BrandMarkProps) {
  const content = (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`flex shrink-0 items-center justify-center rounded-[9px] bg-[#3b0a6b] ${
          size === "sm" ? "h-7 w-7" : "h-8 w-8"
        }`}
      >
        <svg
          width={size === "sm" ? 14 : 16}
          height={size === "sm" ? 14 : 16}
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 12L12 4M12 4H6.5M12 4V9.5"
            stroke="#00e5ff"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span
        className={`font-brand leading-none font-bold tracking-[0.03em] ${
          size === "sm" ? "text-[15px]" : "text-[17px]"
        } ${inverted ? "text-white" : "text-[#050505]"}`}
      >
        RISX
        {suffix ? (
          <span
            className={`ml-1 font-semibold ${
              inverted ? "text-[#00e5ff]" : "text-[#3b0a6b]"
            }`}
          >
            {suffix}
          </span>
        ) : null}
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link
      href={href}
      className="inline-flex items-center rounded-[8px] transition-opacity duration-150 hover:opacity-90"
    >
      {content}
    </Link>
  );
}
