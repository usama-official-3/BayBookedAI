import { cn } from "@/lib/cn";

/** Fixed (deterministic) bar heights so server and client render the same markup. */
const BAR_SEEDS = [
  0.35, 0.6, 0.9, 0.5, 0.75, 1, 0.55, 0.8, 0.4, 0.95, 0.65, 0.45, 0.85, 0.6, 0.3, 0.7, 0.5,
  0.9, 0.4, 0.65, 0.8, 0.35, 0.55, 0.75,
];

type WaveformProps = {
  bars?: number;
  active?: boolean;
  className?: string;
  barClassName?: string;
};

/** Voice waveform. Bars bounce while `active`, settle to a flat line when idle. */
export function Waveform({ bars = 18, active = true, className, barClassName }: WaveformProps) {
  return (
    <div className={cn("flex h-6 items-center gap-[3px]", className)} aria-hidden>
      {Array.from({ length: bars }, (_, i) => {
        const seed = BAR_SEEDS[i % BAR_SEEDS.length];
        return (
          <span
            key={i}
            className={cn(
              "w-[3px] origin-center rounded-full bg-gradient-to-t transition-[height,opacity] duration-500",
              active ? "wave-bar opacity-100" : "opacity-40",
              barClassName ?? "from-brand-500 to-violet-400",
            )}
            style={{
              height: active ? `${Math.round(seed * 100)}%` : "18%",
              animationDelay: `${(i % 7) * -0.13}s`,
              animationDuration: `${0.7 + seed * 0.6}s`,
            }}
          />
        );
      })}
    </div>
  );
}
