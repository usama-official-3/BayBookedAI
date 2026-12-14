"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, CalendarDays, ChartNoAxesColumn, Play, Star, Zap } from "lucide-react";
import { PrimaryButton, SecondaryButton } from "@/components/ui/buttons";
import { CTA_LINKS, HERO } from "@/content/site";
import { CallStage } from "./call-stage";

const EASE = [0.16, 1, 0.3, 1] as const;
const ICONS = { calendar: CalendarDays, chart: ChartNoAxesColumn, zap: Zap } as const;
const AVATARS = [
  { i: "MR", c: "from-[#2f6fed] to-[#6b5cff]" },
  { i: "JT", c: "from-[#0ea5e9] to-[#2f6fed]" },
  { i: "DK", c: "from-[#8b7dff] to-[#c06bff]" },
  { i: "SA", c: "from-[#10b981] to-[#0ea5e9]" },
];

function Words({
  text,
  delay,
  className,
  wordClassName,
}: {
  text: string;
  delay: number;
  className?: string;
  wordClassName?: string;
}) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  return (
    <span className={className}>
      {words.map((w, i) => (
        <span key={`${w}-${i}`} className="inline-block overflow-hidden pb-[0.1em] align-bottom">
          <motion.span
            className={`inline-block ${wordClassName ?? ""}`}
            initial={reduce ? false : { y: "110%" }}
            animate={{ y: "0%" }}
            transition={{ duration: 0.9, delay: delay + i * 0.07, ease: EASE }}
          >
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export function Hero() {
  const reduce = useReducedMotion();
  const fadeUp = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay, ease: EASE },
  });

  return (
    <section id="top" aria-labelledby="hero-heading" className="bg-mesh relative isolate overflow-hidden">
      <div className="bg-dots absolute inset-0 -z-10" aria-hidden />
      {/* fade into the next (white) section */}
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-surface" aria-hidden />

      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pt-28 pb-20 sm:px-8 sm:pt-32 lg:min-h-[100svh] lg:grid-cols-[1.08fr_0.92fr] lg:gap-10 lg:pt-32 lg:pb-20 2xl:max-w-[88rem]">
        {/* ---------- Copy ---------- */}
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <motion.p
            {...fadeUp(0.1)}
            className="inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-surface py-1.5 pr-3.5 pl-1.5 text-left text-[0.74rem] leading-tight font-medium text-slate-700 sm:gap-2.5 sm:pr-4 shadow-[0_1px_2px_rgb(16_24_40/0.05)] sm:text-sm"
          >
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-mint-500/10 px-2.5 py-1 text-[0.66rem] font-bold tracking-wider whitespace-nowrap text-mint-600 uppercase">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full rounded-full bg-mint-500 motion-safe:animate-ring" />
                <span className="relative inline-flex size-1.5 rounded-full bg-mint-500" />
              </span>
              Live 24/7
            </span>
            <span className="max-[400px]:hidden">{HERO.eyebrow}</span>
            <span className="hidden max-[400px]:inline">AI Receptionist for Auto Shops</span>
          </motion.p>

          <h1
            id="hero-heading"
            className="mt-6 font-display text-[2.5rem] leading-[1.04] font-bold tracking-[-0.045em] text-ink-900 sm:text-[3.5rem] lg:text-[3.3rem] xl:text-[3.95rem] 2xl:text-[4.4rem]"
          >
            <Words text={HERO.titleLine1} delay={0.15} className="block" />
            <Words
              text={HERO.titleLine2}
              delay={0.35}
              className="block"
              wordClassName="text-gradient"
            />
          </h1>

          <motion.p
            {...fadeUp(0.55)}
            className="mt-6 max-w-[34rem] text-base leading-relaxed text-pretty text-slate-600 sm:text-lg"
          >
            {HERO.body}
          </motion.p>

          <motion.ul {...fadeUp(0.65)} className="mt-7 flex flex-wrap justify-center gap-2.5 lg:justify-start">
            {HERO.valuePoints.map(({ icon, label }) => {
              const Icon = ICONS[icon];
              return (
                <li
                  key={label}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-2 text-[0.8rem] font-medium text-slate-700 shadow-[0_1px_2px_rgb(16_24_40/0.04)] sm:text-sm"
                >
                  <span className="grid size-5 place-items-center rounded-full bg-brand-50">
                    <Icon className="size-3 text-brand-500" strokeWidth={2.5} aria-hidden />
                  </span>
                  {label}
                </li>
              );
            })}
          </motion.ul>

          <motion.div
            {...fadeUp(0.75)}
            className="mt-9 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center"
          >
            <PrimaryButton href={CTA_LINKS.bookDemo} size="lg">
              {HERO.primaryCta}
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
            </PrimaryButton>
            <SecondaryButton href={CTA_LINKS.watch} size="lg" className="pl-2.5">
              <span className="relative grid size-9 place-items-center rounded-full bg-ink-950 text-white dark:bg-brand-500">
                <span className="absolute inset-0 rounded-full bg-brand-500/25 motion-safe:animate-ring" />
                <Play className="relative ml-0.5 size-3 fill-current" aria-hidden />
              </span>
              {HERO.secondaryCta}
              <span className="text-sm font-medium text-slate-400">({HERO.secondaryCtaMeta})</span>
            </SecondaryButton>
          </motion.div>

          <motion.div {...fadeUp(0.85)} className="mt-9 flex flex-col items-center gap-3 sm:flex-row">
            <div className="flex -space-x-2.5" aria-hidden>
              {AVATARS.map((a) => (
                <span
                  key={a.i}
                  className={`grid size-10 place-items-center rounded-full border-2 border-surface bg-gradient-to-br ${a.c} text-[0.7rem] font-bold text-white shadow-sm`}
                >
                  {a.i}
                </span>
              ))}
            </div>
            <div className="text-center sm:text-left">
              <div className="flex items-center justify-center gap-0.5 sm:justify-start" role="img" aria-label="Rated 5 out of 5">
                {[0, 1, 2, 3, 4].map((s) => (
                  <Star key={s} className="size-3.5 fill-amber-400 text-amber-400" aria-hidden />
                ))}
              </div>
              <p className="mt-1 max-w-[20rem] text-sm leading-snug text-slate-500">
                <span className="font-semibold text-ink-900">{HERO.socialProofStrong}</span> {HERO.socialProofRest}
              </p>
            </div>
          </motion.div>
        </div>

        {/* ---------- Live AI call stage ---------- */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 30, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.1, delay: 0.25, ease: EASE }}
          className="sm:px-10 lg:px-6"
        >
          <CallStage />
        </motion.div>
      </div>
    </section>
  );
}
