"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { brand } from "@/lib/brand/brand.config";
import {
  isIOS,
  isStandalone,
  installDismissedRecently,
  INSTALL_DISMISS_KEY,
  type BeforeInstallPromptEvent,
} from "@/lib/pwa";

/**
 * Custom A2HS banner. On Chromium it captures `beforeinstallprompt` and drives
 * the native install; on iOS Safari (no such event) it shows Share→«На экран
 * Домой» instructions. Hidden when already installed or recently dismissed.
 */
export function InstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [iosHint, setIosHint] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (isStandalone() || installDismissedRecently()) return;

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setOpen(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);

    const onInstalled = () => {
      setOpen(false);
      setDeferred(null);
    };
    window.addEventListener("appinstalled", onInstalled);

    // iOS never fires beforeinstallprompt — offer manual instructions after a beat.
    let t: ReturnType<typeof setTimeout> | undefined;
    if (isIOS()) {
      t = setTimeout(() => {
        setIosHint(true);
        setOpen(true);
      }, 2500);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      if (t) clearTimeout(t);
    };
  }, []);

  function dismiss() {
    setOpen(false);
    try {
      localStorage.setItem(INSTALL_DISMISS_KEY, String(Date.now()));
    } catch {
      /* private mode — fine, banner just reappears next session */
    }
  }

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
    setOpen(false);
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ type: "spring", damping: 26, stiffness: 320 }}
          className="fixed inset-x-0 z-[80] mx-auto w-[calc(100%-2rem)] max-w-md"
          style={{ bottom: "calc(var(--tabbar-h) + var(--safe-bottom) + 12px)" }}
        >
          <div className="panel flex items-start gap-3 p-4 shadow-lg md:bottom-6">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-surface-2 ring-1 ring-[color:var(--line-accent)]">
              <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden>
                <path d="M9 9l7 14 7-14" fill="none" stroke="var(--accent)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold">Установить {brand.name}</div>
              {iosHint ? (
                <p className="mt-0.5 text-xs leading-relaxed text-text-dim">
                  Нажмите <span className="text-text">Поделиться</span> и выберите
                  <span className="text-text"> «На экран Домой»</span>.
                </p>
              ) : (
                <p className="mt-0.5 text-xs leading-relaxed text-text-dim">
                  Быстрый доступ с домашнего экрана и работа офлайн.
                </p>
              )}
              {!iosHint && (
                <div className="mt-3 flex gap-2">
                  <Button size="sm" onClick={install}>
                    <Icon name="arrow-down" size={15} /> Установить
                  </Button>
                  <Button size="sm" variant="ghost" onClick={dismiss}>
                    Позже
                  </Button>
                </div>
              )}
            </div>
            <button
              onClick={dismiss}
              aria-label="Закрыть"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-text-muted hover:bg-surface-2 hover:text-text"
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
