import Image from "next/image";
import { ArrowRight, CalendarCheck, Check, PhoneIncoming, Star } from "lucide-react";
import { PrimaryButton } from "@/components/ui/buttons";
import { Reveal } from "@/components/ui/reveal";
import { Waveform } from "@/components/ui/waveform";
import { CTA_LINKS, FINAL_CTA, STATS } from "@/content/site";

const INITIALS = ["MR", "JT", "AK", "PD"];

const CHIPS = [
  { icon: PhoneIncoming, title: "Call answered by AI", meta: "After hours · 11:42 PM", tone: "mint" },
  { icon: CalendarCheck, title: "Check engine light", meta: "Booked · Tue 9:30 AM · Bay 2", tone: "brand" },
  { icon: CalendarCheck, title: "Brake inspection", meta: "Booked · Mon 8:30 AM · Bay 1", tone: "brand" },
] as const;

const STREAKS = [
  { top: "18%", width: "34%", delay: "0s", dur: "3.6s", color: "rgb(125 211 252/0.9)" },
  { top: "42%", width: "46%", delay: "1.3s", dur: "4.2s", color: "rgb(143 180 255/0.85)" },
  { top: "66%", width: "28%", delay: "2.4s", dur: "3.2s", color: "rgb(196 181 253/0.8)" },
  { top: "84%", width: "40%", delay: "0.7s", dur: "4.6s", color: "rgb(125 211 252/0.7)" },
];

/**
 * A night-time shop scene where the car is "alive": slow camera push-in,
 * breathing headlights and beam, a light sweep over the body, light trails
 * on the wet floor, a flickering neon sign and live booking chips.
 * Everything sits inside an exact 16:9 frame so the effects stay locked
 * to the photo. Pure CSS animations: transform and opacity only.
 */
function CarScene() {
  return (
    <div
      className="relative aspect-[16/9] w-full overflow-hidden md:aspect-[21/9] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-[16/9] lg:h-full lg:w-auto"
      aria-hidden
    >
      <div className="absolute inset-x-0 top-1/2 aspect-[16/9] -translate-y-1/2">
        <div className="cta-kenburns absolute inset-0">
          <Image
            src="/images/shop-night.jpg"
            alt=""
            fill
            sizes="(min-width: 1024px) 50rem, 100vw"
            className="object-cover"
          />
          {/* neon sign glow */}
          <div className="cta-neon absolute top-[20%] left-[75%] h-[14%] w-[17%] rounded-full bg-[radial-gradient(closest-side,rgb(125_211_252/0.55),transparent)] mix-blend-screen" />
          {/* headlight beam */}
          <div className="cta-beam absolute inset-0 bg-[linear-gradient(to_left,rgb(219_234_254/0.75)_0%,rgb(147_197_253/0.3)_18%,transparent_42%)] mix-blend-screen [clip-path:polygon(65%_49.5%,65%_54%,14%_92%,4%_62%)]" />
          {/* headlight */}
          <div className="absolute top-[52%] left-[64.6%] w-[13%] -translate-x-1/2 -translate-y-1/2">
            <div className="cta-headlight aspect-square rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.95),rgb(191_219_254/0.6)_28%,rgb(96_165_250/0.18)_60%,transparent)] mix-blend-screen" />
          </div>
          {/* anamorphic flare */}
          <div className="cta-headlight absolute top-[51.7%] left-[64.6%] h-[0.7%] w-[34%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(224_242_254/0.95),rgb(125_211_252/0.4)_45%,transparent)] mix-blend-screen" />
          {/* light sweep across the body */}
          <div className="absolute top-[40%] left-[53%] h-[27%] w-[35%] overflow-hidden [mask-image:radial-gradient(ellipse_60%_55%_at_50%_55%,black_55%,transparent)]">
            <div className="cta-sweep h-full w-1/4 bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.32),transparent)]" />
          </div>
        </div>

        {/* light trails on the wet floor */}
        <div className="absolute top-[64%] right-0 bottom-[4%] left-[40%] overflow-hidden">
          {STREAKS.map((s) => (
            <span
              key={s.top}
              className="cta-streak absolute left-0 h-[2px] rounded-full"
              style={{
                top: s.top,
                width: s.width,
                animationDelay: s.delay,
                animationDuration: s.dur,
                background: `linear-gradient(90deg, transparent, ${s.color})`,
                boxShadow: `0 0 12px 1px ${s.color}`,
              }}
            />
          ))}
        </div>

      </div>

      {/* blend the scene into the navy card */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(11_18_33/0.15)_0%,transparent_30%,rgb(11_18_33/0.55)_75%,#0b1221_100%)] lg:bg-[linear-gradient(90deg,#0b1221_0%,rgb(11_18_33/0.88)_20%,rgb(11_18_33/0.25)_46%,transparent_62%)]" />
      <div className="absolute inset-0 hidden bg-[linear-gradient(180deg,rgb(11_18_33/0.35),transparent_28%,transparent_78%,rgb(11_18_33/0.45))] lg:block" />

      {/* live booking chips */}
      <div className="absolute top-3 right-3 z-10 hidden w-[15.5rem] sm:top-5 sm:block sm:right-5 sm:w-[17rem] lg:top-[9%] lg:right-auto lg:left-[44%]">
        {CHIPS.map((c, i) => (
          <div
            key={c.title}
            className="cta-chip absolute inset-x-0 top-0 flex items-center gap-3 rounded-2xl border border-white/60 bg-white/95 p-2.5 pr-4 shadow-[0_18px_40px_-14px_rgb(0_0_0/0.6)]"
            style={{ animationDelay: `${i * 3.5}s` }}
          >
            <span
              className={
                c.tone === "mint"
                  ? "grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-mint-600"
                  : "grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-500"
              }
            >
              <c.icon className="size-4" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[0.8rem] font-semibold text-ink-900">{c.title}</span>
              <span className="block truncate text-[0.7rem] text-slate-500">{c.meta}</span>
            </span>
            <span className="ml-auto grid size-5 shrink-0 place-items-center rounded-full bg-mint-500 text-white">
              <Check className="size-3" strokeWidth={3.5} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Closing CTA — one deep-navy card on the light page for contrast. */
export function FinalCta() {
  return (
    <section id="book-demo" aria-labelledby="cta-heading" className="cv-auto relative bg-canvas px-3 pb-20 sm:px-5 sm:pb-28">
      <Reveal>
        {/* rotating light border */}
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#1d2b4d] p-px shadow-[0_40px_80px_-40px_rgb(11_18_33/0.7)] sm:rounded-[2.25rem] 2xl:max-w-[88rem]">
          <div
            className="pointer-events-none absolute top-1/2 left-1/2 aspect-square w-[160%] -translate-x-1/2 -translate-y-1/2 bg-[conic-gradient(from_0deg,transparent_0deg,rgb(143_180_255/0.95)_50deg,transparent_110deg,transparent_180deg,rgb(167_139_250/0.9)_230deg,transparent_290deg)] motion-safe:animate-[spin_9s_linear_infinite]"
            aria-hidden
          />
          <div className="palette-fixed relative isolate overflow-hidden rounded-[calc(2rem-1px)] bg-ink-900 sm:rounded-[calc(2.25rem-1px)]">
            <CarScene />

            {/* soft glow behind the text */}
            <div className="pointer-events-none absolute -top-48 -left-32 size-[34rem] rounded-full bg-[radial-gradient(closest-side,rgb(47_111_237/0.32),transparent)]" aria-hidden />
            <div className="pointer-events-none absolute inset-x-[8%] top-0 h-px bg-[linear-gradient(90deg,transparent,rgb(191_219_254/0.7),transparent)]" aria-hidden />

            <div className="relative -mt-8 px-6 pb-10 sm:-mt-12 sm:px-10 sm:pb-12 lg:mt-0 lg:max-w-[34rem] lg:px-14 lg:py-14 xl:max-w-[57rem]">
              <div className="mb-5 inline-flex max-w-full items-center gap-3 rounded-full border border-white/10 bg-ink-900/60 py-1.5 pr-4 pl-2">
                <Image src="/images/shield-logo.png" alt="" width={24} height={24} />
                <Waveform bars={12} className="h-4 max-[400px]:hidden" barClassName="from-brand-300 to-white" />
                <span className="truncate text-xs font-semibold text-slate-200">Your AI receptionist is ready</span>
              </div>

              <h2
                id="cta-heading"
                className="font-display text-[1.85rem] leading-[1.12] font-bold tracking-[-0.035em] text-white sm:text-4xl lg:text-[2.1rem] xl:text-[2.45rem]"
              >
                {FINAL_CTA.line1}
                <span className="mt-1 block bg-[linear-gradient(100deg,#8fb4ff,#c3b9ff_55%,#7dd3fc)] bg-clip-text text-transparent">
                  {FINAL_CTA.line2}
                </span>
              </h2>

              <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2.5">
                {FINAL_CTA.bullets.map((b) => (
                  <li key={b} className="inline-flex items-center gap-2 text-sm font-medium text-slate-300">
                    <span className="grid size-5 place-items-center rounded-full bg-mint-500/20 ring-1 ring-mint-500/30">
                      <Check className="size-3 text-emerald-300" strokeWidth={3.5} aria-hidden />
                    </span>
                    {b}
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <PrimaryButton href={CTA_LINKS.bookDemo} size="lg" className="w-full sm:w-auto">
                  {FINAL_CTA.button}
                  <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
                </PrimaryButton>
                <a
                  href={CTA_LINKS.watch}
                  className="inline-flex h-14 w-full items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-7 text-base font-semibold text-white transition-colors hover:bg-white/10 sm:w-auto"
                >
                  See how it works
                </a>
                <div className="flex items-center gap-3 sm:ml-2 lg:hidden xl:flex">
                  <div className="flex -space-x-1.5">
                    {INITIALS.map((i, n) => (
                      <span
                        key={i}
                        className="grid size-8 place-items-center rounded-full bg-[linear-gradient(135deg,#2f6fed,#8b5cf6)] text-[0.6rem] font-bold tracking-tight text-white ring-2 ring-ink-900"
                        style={{ opacity: 1 - n * 0.12 }}
                      >
                        {i}
                      </span>
                    ))}
                  </div>
                  <div className="text-xs leading-tight text-slate-400">
                    <span className="flex gap-0.5 text-amber-400" aria-label="5 out of 5 stars">
                      {Array.from({ length: 5 }, (_, k) => (
                        <Star key={k} className="size-3 fill-current" aria-hidden />
                      ))}
                    </span>
                    Trusted by {STATS[2].value}
                    {STATS[2].suffix} shops
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
