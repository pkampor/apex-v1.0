import type { Asset } from "@/lib/mock/types";
import { cn } from "@/lib/utils";

/**
 * Typographic asset token — a tinted rounded chip with a currency/bank mark.
 * Deliberately NOT stock 3D coins (ТЗ §7.4). Per-asset tint lives on the asset
 * (it's data, not theme), the rest is design-token driven.
 */
const MARK: Record<string, string> = {
  usdt: "₮",
  btc: "₿",
  eth: "Ξ",
  ton: "◆",
  sber: "С",
  tbank: "Т",
  alfa: "А",
  sbp: "₽",
  cash: "₽",
};

const sizeMap = {
  sm: "h-7 w-7 text-sm rounded-[7px]",
  md: "h-9 w-9 text-base rounded-[9px]",
  lg: "h-11 w-11 text-lg rounded-[11px]",
};

export function AssetGlyph({
  asset,
  size = "md",
  className,
}: {
  asset: Asset;
  size?: keyof typeof sizeMap;
  className?: string;
}) {
  const mark = MARK[asset.icon] ?? asset.short.slice(0, 1);
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center font-mono font-semibold",
        sizeMap[size],
        className
      )}
      style={{
        color: asset.tint,
        backgroundColor: `${asset.tint}1a`,
        boxShadow: `inset 0 0 0 1px ${asset.tint}40`,
      }}
      aria-hidden
    >
      {mark}
      {asset.network && asset.type === "CRYPTO" && (
        <span className="absolute -bottom-1 -right-1 rounded-full bg-base px-1 text-[8px] font-medium leading-[1.4] text-text-muted ring-1 ring-[color:var(--line)]">
          {asset.network}
        </span>
      )}
    </span>
  );
}
