import { Sparkles } from "lucide-react";
import { MARQUEE, SOFTWARE } from "@/content/site";

/** Infinite capability ticker + "keep your software" strip. */
export function TrustMarquee() {
  const items = [...MARQUEE, ...MARQUEE];

  return (
    <section aria-label="Highlights" className="relative border-y border-line bg-surface py-7">
      <div className="group relative flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
        <ul className="flex shrink-0 items-center gap-8 pr-8 will-change-transform motion-safe:animate-marquee group-hover:[animation-play-state:paused]">
          {items.map((m, i) => (
            <li
              key={`${m}-${i}`}
              className="flex shrink-0 items-center gap-8 font-display text-base font-semibold tracking-tight whitespace-nowrap text-slate-700 sm:text-lg"
              aria-hidden={i >= MARQUEE.length}
            >
              {m}
              <Sparkles className="size-4 text-brand-400" aria-hidden />
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-auto mt-6 flex max-w-7xl flex-col items-center justify-center gap-3 px-5 sm:flex-row sm:gap-8">
        <p className="text-[0.7rem] font-semibold tracking-[0.18em] text-slate-400 uppercase">
          Keep the shop software you already use
        </p>
        <ul className="flex flex-wrap items-center justify-center gap-x-7 gap-y-2">
          {SOFTWARE.map((s) => (
            <li
              key={s}
              className="font-display text-sm font-bold tracking-tight text-slate-400 transition-colors hover:text-ink-900 sm:text-base"
            >
              {s}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
