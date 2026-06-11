import type { SVGProps } from "react";

/**
 * Minimal line-icon set, 24px grid, 1.6 stroke. No emoji anywhere in the UI
 * (Промт №1). currentColor inherits, so icons take accent/semantic colour from
 * their context.
 */
export type IconName =
  | "exchange"
  | "orders"
  | "swap"
  | "rates"
  | "profile"
  | "arrow-down"
  | "arrow-right"
  | "search"
  | "copy"
  | "check"
  | "clock"
  | "shield"
  | "telegram"
  | "chevron"
  | "bolt"
  | "lock"
  | "sun"
  | "moon"
  | "menu";

const PATHS: Record<IconName, JSX.Element> = {
  exchange: (
    <>
      <path d="M4 8h13l-3-3M20 16H7l3 3" />
    </>
  ),
  orders: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2.5" />
      <path d="M8 9h8M8 13h8M8 17h5" />
    </>
  ),
  swap: (
    <>
      <path d="M8 5v14M8 5L5 8M8 5l3 3" />
      <path d="M16 19V5M16 19l3-3M16 19l-3-3" />
    </>
  ),
  rates: (
    <>
      <path d="M4 19V5M4 19h16" />
      <path d="M7 15l3.5-4 3 2.5L20 7" />
    </>
  ),
  profile: (
    <>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 20c1.2-3.3 4-5 7-5s5.8 1.7 7 5" />
    </>
  ),
  "arrow-down": <path d="M12 5v14M12 19l-5-5M12 19l5-5" />,
  "arrow-right": <path d="M5 12h14M19 12l-5-5M19 12l-5 5" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="M20 20l-3.5-3.5" />
    </>
  ),
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h8" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  telegram: <path d="M21 5L3 12l5 2 2 5 3-4 4 3 4-13z" />,
  chevron: <path d="M9 6l6 6-6 6" />,
  bolt: <path d="M13 3L5 13h6l-1 8 8-10h-6l1-8z" />,
  lock: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
    </>
  ),
  moon: <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
};

export function Icon({
  name,
  size = 20,
  ...props
}: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      {PATHS[name]}
    </svg>
  );
}
