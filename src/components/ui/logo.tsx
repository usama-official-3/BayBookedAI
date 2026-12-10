import Image from "next/image";
import { cn } from "@/lib/cn";

/** BayBookedAI shield + wordmark. `tone` = text colour for light or dark backgrounds. */
export function Logo({
  className,
  size = 34,
  tone = "dark",
}: {
  className?: string;
  size?: number;
  tone?: "dark" | "light";
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 font-display", className)}>
      <Image
        src="/images/shield-logo.png"
        alt=""
        width={size}
        height={size}
        className="shrink-0 object-contain"
        preload
      />
      <span className="text-[1.08em] leading-none font-bold tracking-[-0.02em]">
        <span className={tone === "dark" ? "text-ink-900" : "text-white"}>BayBooked</span>
        <span className="text-brand-500">AI</span>
        <sup className="ml-0.5 text-[0.5em] font-semibold text-brand-500">®</sup>
      </span>
    </span>
  );
}
