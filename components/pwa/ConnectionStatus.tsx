"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

/**
 * Connectivity banner. Shows a persistent strip while offline (with a link to
 * the last-known rates) and a brief confirmation when the connection returns.
 */
export function ConnectionStatus() {
  const [state, setState] = useState<"online" | "offline" | "restored">("online");

  useEffect(() => {
    if (typeof navigator !== "undefined" && !navigator.onLine) setState("offline");

    let restoreTimer: ReturnType<typeof setTimeout> | undefined;
    const goOffline = () => setState("offline");
    const goOnline = () => {
      setState("restored");
      restoreTimer = setTimeout(() => setState("online"), 2500);
    };
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);
    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
      if (restoreTimer) clearTimeout(restoreTimer);
    };
  }, []);

  const offline = state === "offline";
  const restored = state === "restored";

  return (
    <AnimatePresence>
      {(offline || restored) && (
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -40, opacity: 0 }}
          transition={{ type: "spring", damping: 28, stiffness: 360 }}
          className="fixed inset-x-0 top-0 z-[65] flex h-8 items-center justify-center gap-2 text-xs font-medium"
          style={{
            background: offline ? "var(--warn)" : "var(--pos)",
            color: "var(--bg-base)",
          }}
        >
          {offline ? (
            <>
              <Icon name="bolt" size={14} />
              Нет соединения — данные могут быть неактуальны.
              <Link href="/offline" className="underline underline-offset-2">
                Последние курсы
              </Link>
            </>
          ) : (
            <>
              <Icon name="check" size={14} /> Соединение восстановлено
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
