"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
      className={`btn-outline inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${className}`}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-[#00e5ff]" strokeWidth={1.9} />
      ) : (
        <Moon className="h-4 w-4 text-[#3b0a6b]" strokeWidth={1.9} />
      )}
    </button>
  );
}
