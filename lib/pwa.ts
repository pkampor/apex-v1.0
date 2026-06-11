/** Small PWA helpers shared by the install prompt / push toggle. */

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  prompt: () => Promise<void>;
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    // iOS Safari
    (navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

export function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

export const INSTALL_DISMISS_KEY = "vektor:install-dismissed";
/** Re-offer install only after this many days since dismissal. */
export const INSTALL_DISMISS_DAYS = 14;

export function installDismissedRecently(): boolean {
  if (typeof localStorage === "undefined") return false;
  const ts = Number(localStorage.getItem(INSTALL_DISMISS_KEY));
  if (!ts) return false;
  return Date.now() - ts < INSTALL_DISMISS_DAYS * 86_400_000;
}
