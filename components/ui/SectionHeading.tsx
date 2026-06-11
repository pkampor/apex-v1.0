import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";

export function SectionHeading({
  eyebrow,
  title,
  link,
}: {
  eyebrow?: ReactNode;
  title: string;
  link?: { href: string; label: string };
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <span className="mb-2 block text-xs font-medium uppercase tracking-wider text-accent">
            {eyebrow}
          </span>
        )}
        <h2 className="text-[var(--fs-h2)]">{title}</h2>
      </div>
      {link && (
        <Link
          href={link.href}
          className="group inline-flex shrink-0 items-center gap-1.5 text-sm text-text-dim transition-colors hover:text-accent"
        >
          {link.label}
          <Icon
            name="arrow-right"
            size={16}
            className="transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      )}
    </div>
  );
}
