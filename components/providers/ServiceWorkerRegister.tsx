"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

/**
 * Registers the PWA service worker (manual SW in /public/sw.js) and surfaces an
 * "update available" toast when a new SW is waiting — the user opts in, then we
 * SKIP_WAITING and reload. Disabled in dev to avoid caching the HMR pipeline.
 */
export function ServiceWorkerRegister() {
  const [updateReady, setUpdateReady] = useState(false);
  const regRef = useRef<ServiceWorkerRegistration | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    let reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (reloaded) return;
      reloaded = true;
      window.location.reload();
    });

    const onLoad = () => {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          regRef.current = reg;
          if (reg.waiting) setUpdateReady(true);
          reg.addEventListener("updatefound", () => {
            const nw = reg.installing;
            if (!nw) return;
            nw.addEventListener("statechange", () => {
              if (nw.state === "installed" && navigator.serviceWorker.controller) {
                setUpdateReady(true);
              }
            });
          });
        })
        .catch(() => {
          /* registration failures are non-fatal for the demo */
        });
    };
    window.addEventListener("load", onLoad);
    return () => window.removeEventListener("load", onLoad);
  }, []);

  function applyUpdate() {
    regRef.current?.waiting?.postMessage({ type: "SKIP_WAITING" });
    setUpdateReady(false);
  }

  return (
    <AnimatePresence>
      {updateReady && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          className="fixed inset-x-0 z-[80] mx-auto w-[calc(100%-2rem)] max-w-sm"
          style={{ bottom: "calc(var(--tabbar-h) + var(--safe-bottom) + 12px)" }}
        >
          <div className="panel flex items-center justify-between gap-3 p-3 shadow-lg">
            <span className="inline-flex items-center gap-2 text-sm text-text-dim">
              <Icon name="bolt" size={16} className="text-accent" />
              Доступно обновление
            </span>
            <Button size="sm" onClick={applyUpdate}>
              Обновить
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
