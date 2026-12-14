import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Tone } from "@/content/v2";

/* ---------- Status badge — same tones as the real app ---------- */

const TONE: Record<Tone, string> = {
  success: "bg-app-ok-bg text-app-ok",
  warning: "bg-app-warn-bg text-app-warn",
  danger: "bg-app-bad-bg text-app-bad",
  info: "bg-app-info-bg text-app-info",
  neutral: "bg-app-neutral-bg text-app-neutral",
};

export function toneFor(label: string): Tone {
  const l = label.toLowerCase();
  if (["completed", "confirmed", "delivered", "new", "published", "live", "active", "ai booked"].includes(l)) return "success";
  if (["missed", "failed", "cancelled"].includes(l)) return "danger";
  if (["no show", "callback needed", "draft only", "on hold", "held (not confirmed)"].includes(l)) return "warning";
  if (["scheduled", "ringing", "in progress", "queued", "returning", "manual", "imported"].includes(l)) return "info";
  return "neutral";
}

export function StatusBadge({ children, tone, className }: { children: ReactNode; tone?: Tone; className?: string }) {
  const t = tone ?? toneFor(String(children));
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap", TONE[t], className)}>
      {children}
    </span>
  );
}

/* ---------- App card (real: rounded-[1.35rem] border-navy/[0.08]) ---------- */

export function AppCard({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div
      style={style}
      className={cn(
        "rounded-[1.35rem] border border-[rgb(16_24_39/0.08)] bg-app-surface shadow-[0_2px_8px_rgba(16,24,39,0.03),0_14px_32px_-18px_rgba(16,24,39,0.12)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-[11px] font-semibold tracking-[0.18em] text-app-primary uppercase", className)}>{children}</p>;
}

/* ---------- Brand mark ---------- */

export function ShieldMark({ size = 28, className }: { size?: number; className?: string }) {
  return <Image src="/images/shield-logo.png" alt="" width={size} height={size} className={cn("shrink-0 object-contain", className)} />;
}

export function Wordmark({ className, dark = false }: { className?: string; dark?: boolean }) {
  return (
    <span className={cn("font-display font-semibold tracking-[-0.01em]", className)}>
      <span className={dark ? "text-white" : "text-app-fg"}>BayBooked</span>
      <span className="text-[#3B82F6]">AI</span>
    </span>
  );
}

/* ---------- Realistic smartphone frame (design size 300 × 620) ---------- */

export function PhoneFrame({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div
      style={style}
      className={cn(
        "relative h-[620px] w-[300px] rounded-[3rem] bg-[linear-gradient(145deg,#2a2f3a,#0c0f15_45%,#1b1f28)] p-[10px] shadow-[0_50px_100px_-30px_rgb(0_0_0/0.8),inset_0_0_0_1.5px_rgb(255_255_255/0.12)]",
        className,
      )}
    >
      {/* side buttons */}
      <span className="absolute top-[120px] -left-[3px] h-14 w-[3px] rounded-l bg-[#2a2f3a]" />
      <span className="absolute top-[190px] -left-[3px] h-14 w-[3px] rounded-l bg-[#2a2f3a]" />
      <span className="absolute top-[150px] -right-[3px] h-20 w-[3px] rounded-r bg-[#2a2f3a]" />
      <div className="relative h-full w-full overflow-hidden rounded-[2.4rem] bg-black">
        {/* dynamic island */}
        <span className="absolute top-[11px] left-1/2 z-30 h-[26px] w-[92px] -translate-x-1/2 rounded-full bg-black" />
        <div className="absolute inset-x-0 top-0 z-20 flex h-12 items-center justify-between px-7 pt-1 text-[13px] font-semibold text-white">
          <span>2:14</span>
          <span className="flex items-center gap-1.5">
            <span className="flex items-end gap-[2px]">
              {[4, 6, 8, 10].map((h) => (
                <span key={h} className="w-[3px] rounded-sm bg-white" style={{ height: h }} />
              ))}
            </span>
            <span className="ml-1 h-[11px] w-[22px] rounded-[3px] border border-white/60 p-[1.5px]">
              <span className="block h-full w-[70%] rounded-[1.5px] bg-white" />
            </span>
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------- Waveform (deterministic bars; animates only while active) ---------- */

const SEEDS = [0.35, 0.7, 0.5, 0.95, 0.6, 0.8, 0.45, 1, 0.55, 0.75, 0.4, 0.9, 0.65, 0.5, 0.85, 0.6, 0.38, 0.72, 0.52, 0.88];

export function Wave({
  active,
  bars = 20,
  className,
  barClassName = "bg-app-primary",
}: {
  active: boolean;
  bars?: number;
  className?: string;
  barClassName?: string;
}) {
  return (
    <div className={cn("flex h-8 items-center gap-[3px]", className)} aria-hidden>
      {Array.from({ length: bars }, (_, i) => {
        const s = SEEDS[i % SEEDS.length];
        return (
          <span
            key={i}
            className={cn("wave-bar h-full w-[3px] origin-center rounded-full transition-transform duration-300", barClassName)}
            style={{
              animationDuration: `${0.55 + s * 0.5}s`,
              animationDelay: `${-i * 0.09}s`,
              animationName: active ? undefined : "none",
              transform: active ? undefined : "scaleY(0.18)",
            }}
          />
        );
      })}
    </div>
  );
}

/* ---------- AI receptionist visual ---------- */

export function AiOrb({ speaking, size = 132, className }: { speaking: boolean; size?: number; className?: string }) {
  return (
    <div className={cn("relative grid place-items-center", className)} style={{ width: size, height: size }} aria-hidden>
      <span
        className={cn("absolute inset-0 rounded-full bg-[radial-gradient(closest-side,rgb(57_120_246/0.45),transparent)] transition-opacity duration-500", speaking ? "opacity-100" : "opacity-50")}
      />
      {speaking ? <span className="v2-pulse absolute inset-[14%] rounded-full border border-[#6b9bff]/60" /> : null}
      <span className="absolute inset-[14%] rounded-full border border-white/15" />
      <span className="absolute inset-[24%] rounded-full bg-[linear-gradient(145deg,#5B93FF,#2F63D9)] shadow-[0_0_40px_rgb(57_120_246/0.6),inset_0_2px_0_rgb(255_255_255/0.35)]" />
      <ShieldMark size={Math.round(size * 0.3)} className="relative drop-shadow-[0_2px_6px_rgb(0_0_0/0.35)]" />
    </div>
  );
}

/* ---------- Fake browser chrome around app screens ---------- */

export function AppWindow({ children, className, title = "BayBookedAI · Dashboard" }: { children: ReactNode; className?: string; title?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-2xl bg-[#e8edf5] shadow-[0_40px_100px_-40px_rgb(15_23_42/0.4),0_0_0_1px_rgb(15_23_42/0.08)] dark:bg-[#0d1524] dark:shadow-[0_40px_100px_-30px_rgb(0_0_0/0.85),0_0_0_1px_rgb(255_255_255/0.08)]", className)}>
      <div className="flex h-9 items-center gap-2 border-b border-[#0e1726]/[0.06] px-4 dark:border-white/[0.06]">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
        <span className="mx-auto rounded-md bg-[#0e1726]/[0.05] px-3 py-0.5 text-[11px] text-[#0e1726]/55 dark:bg-white/[0.06] dark:text-white/55">{title}</span>
      </div>
      <div className="relative h-[calc(100%-2.25rem)]">{children}</div>
    </div>
  );
}
