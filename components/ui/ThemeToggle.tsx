"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

type Theme = "light" | "dark";
const THEME_COLOR: Record<Theme, string> = { light: "#f5f6f8", dark: "#0a0b0d" };

/** Dark/light switch. The actual theme is applied pre-paint by the inline script
 *  in the document head (reads localStorage / OS pref) — this only flips and
 *  persists it. Renders nothing until mounted so SSR can't mismatch. */
export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const cur = (document.documentElement.dataset.theme as Theme) || "dark";
    setTheme(cur);
  }, []);

  function toggle() {
    const next: Theme = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* storage may be blocked — the toggle still works for the session */
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[next]);
    setTheme(next);
  }

  const isLight = theme === "light";
  return (
    <button
      onClick={toggle}
      aria-label={isLight ? "Включить тёмную тему" : "Включить светлую тему"}
      title={isLight ? "Тёмная тема" : "Светлая тема"}
      className={cn(
        "grid h-10 w-10 place-items-center rounded-md text-text-dim transition-colors hover:bg-surface-2 hover:text-text",
        className
      )}
    >
      {theme === null ? (
        <span className="h-5 w-5" />
      ) : (
        <Icon name={isLight ? "moon" : "sun"} size={20} />
      )}
    </button>
  );
}
