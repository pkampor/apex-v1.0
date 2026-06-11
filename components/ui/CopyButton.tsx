"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Icon } from "./Icon";
import { cn } from "@/lib/utils";

/** Copy-to-clipboard with a brief confirmation. Used for addresses/cards. */
export function CopyButton({
  value,
  label,
  className,
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      /* clipboard may be unavailable; the address is still shown */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <button
      onClick={copy}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm px-2 py-1.5 text-xs font-medium transition-colors",
        copied ? "text-pos" : "text-text-dim hover:bg-surface-3 hover:text-text",
        className
      )}
      aria-label={`Скопировать${label ? ` ${label}` : ""}`}
    >
      <motion.span
        key={copied ? "ok" : "copy"}
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 520, damping: 20 }}
        className="inline-flex"
      >
        <Icon name={copied ? "check" : "copy"} size={15} />
      </motion.span>
      {copied ? "Скопировано" : "Копировать"}
    </button>
  );
}
