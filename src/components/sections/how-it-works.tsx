"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import {
  CalendarCheck,
  ChartNoAxesColumn,
  Check,
  Headphones,
  PhoneForwarded,
  TrendingUp,
} from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Waveform } from "@/components/ui/waveform";
import { HOW } from "@/content/site";

const EASE = [0.16, 1, 0.3, 1] as const;

/* ---------- Mini illustrations, one per step ---------- */

function ForwardVisual() {
  return (
    <div className="relative flex h-full items-center justify-between gap-2 px-0.5 sm:gap-3 sm:px-1">
      <div className="rounded-xl border border-line bg-surface px-2.5 py-2 sm:px-3 sm:py-2.5 shadow-[0_1px_2px_rgb(16_24_40/0.05)]">
        <p className="text-[0.6rem] font-semibold tracking-wider text-slate-400 uppercase">Shop line</p>
        <p className="font-display text-[0.8rem] font-bold whitespace-nowrap text-ink-900 sm:text-sm">(555) 010-2048</p>
      </div>
      <div className="relative h-[2px] min-w-4 flex-1 overflow-hidden rounded-full bg-brand-100">
        <span className="absolute inset-y-0 left-0 w-1/3 rounded-full bg-gradient-to-r from-transparent via-brand-500 to-transparent motion-safe:animate-[flow_1.6s_linear_infinite]" />
      </div>
      <div className="relative grid size-11 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(135deg,#6b5cff,#2f6fed)] sm:size-12 shadow-[var(--shadow-glow)]">
        <span className="absolute inset-0 rounded-2xl bg-brand-500/40 motion-safe:animate-ring" />
        <PhoneForwarded className="relative size-5 text-white" aria-hidden />
      </div>
    </div>
  );
}

function HandleVisual() {
  return (
    <div className="flex h-full flex-col justify-center gap-2 px-1">
      <div className="flex items-center gap-2 self-start rounded-2xl rounded-bl-md bg-[linear-gradient(110deg,#2f6fed,#6b5cff)] px-3 py-1.5 text-xs text-white">
        <Headphones className="size-3.5" aria-hidden />
        What&apos;s the year, make &amp; model?
      </div>
      <div className="self-end rounded-2xl rounded-br-md bg-surface px-3 py-1.5 text-xs text-ink-900 shadow-[0_1px_2px_rgb(16_24_40/0.06)] ring-1 ring-line">
        2019 Toyota Camry
      </div>
      <Waveform bars={22} className="mt-1 h-5 self-center" />
    </div>
  );
}

function ControlVisual() {
  const reduce = useReducedMotion();
  const bars = [38, 56, 44, 72, 60, 88, 76];
  return (
    <div className="flex h-full items-end gap-3 px-1">
      <div className="flex h-full flex-1 items-end gap-1.5">
        {bars.map((h, i) => (
          <motion.span
            key={i}
            className="flex-1 origin-bottom rounded-t-md bg-gradient-to-t from-brand-200 to-brand-500"
            style={{ height: `${h}%` }}
            initial={reduce ? false : { scaleY: 0.1 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.15 + i * 0.07, ease: EASE }}
          />
        ))}
      </div>
      <div className="flex flex-col gap-1 rounded-xl border border-line bg-surface px-3 py-2.5 shadow-[0_1px_2px_rgb(16_24_40/0.05)]">
        <span className="inline-flex items-center gap-1.5 text-[0.65rem] text-slate-500">
          <CalendarCheck className="size-3 text-mint-600" aria-hidden /> Booked
        </span>
        <span className="font-display text-lg leading-none font-bold text-ink-900">9 / 12</span>
        <span className="inline-flex items-center gap-1 text-[0.65rem] font-semibold text-mint-600">
          <TrendingUp className="size-3" aria-hidden /> 75%
        </span>
      </div>
    </div>
  );
}

const VISUALS = [ForwardVisual, HandleVisual, ControlVisual];
const STEP_ICONS = [PhoneForwarded, Headphones, ChartNoAxesColumn];
const STEP_NOTES = ["Keeps your existing number", "Answers instantly, 24/7", "Calls, bookings & insights in one place"];

export function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 26, restDelta: 0.001 });
  const scaleLine = reduce ? 1 : progress;

  return (
    <section id="how-it-works" aria-labelledby="how-heading" className="relative overflow-x-clip bg-surface py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 2xl:max-w-[88rem]">
        <SectionHeading
          id="how-heading"
          eyebrow={HOW.eyebrow}
          title={
            <>
              {HOW.titleA}
              <span className="text-gradient">{HOW.titleAccent}</span>
              {HOW.titleB}
            </>
          }
          body={HOW.body}
        />

        <div ref={ref} className="relative mt-16 sm:mt-20">
          {/* Progress rail — horizontal on desktop */}
          <div className="absolute top-[2.25rem] right-[16%] left-[16%] hidden h-[2px] rounded-full bg-line lg:block" aria-hidden>
            <motion.div
              style={{ scaleX: scaleLine }}
              className="h-full origin-left rounded-full bg-[linear-gradient(90deg,#6b5cff,#2f6fed,#0ea5e9)]"
            />
          </div>
          {/* Progress rail — vertical on mobile/tablet */}
          <div className="absolute top-2 bottom-2 left-[1.6rem] hidden w-[2px] rounded-full bg-line sm:left-[2.15rem] sm:block lg:hidden" aria-hidden>
            <motion.div
              style={{ scaleY: scaleLine }}
              className="h-full w-full origin-top rounded-full bg-[linear-gradient(180deg,#6b5cff,#2f6fed,#0ea5e9)]"
            />
          </div>

          <ol className="relative grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-6">
            {HOW.steps.map((step, i) => {
              const Visual = VISUALS[i];
              const Icon = STEP_ICONS[i];
              return (
                <motion.li
                  key={step.n}
                  initial={reduce ? false : { opacity: 0, y: 36 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.8, delay: i * 0.12, ease: EASE }}
                  className="relative flex min-w-0 flex-col sm:pl-20 lg:pl-0"
                >
                  {/* Step node */}
                  <div className="absolute top-3 left-0 hidden sm:block lg:static lg:mb-7 lg:flex lg:justify-center">
                    <span className="relative grid size-[3.3rem] place-items-center rounded-2xl border border-line bg-surface shadow-[0_0_0_6px_var(--color-surface),var(--shadow-card)] sm:size-[4.4rem] lg:size-[4.5rem]">
                      <Icon className="size-5 text-brand-500 sm:size-6" aria-hidden />
                      <span className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-[linear-gradient(135deg,#6b5cff,#2f6fed)] text-[0.62rem] font-bold text-white shadow-[var(--shadow-glow)]">
                        {i + 1}
                      </span>
                    </span>
                  </div>

                  <SpotlightCard className="flex-1 p-5 sm:p-7">
                    <div className="flex items-start justify-between gap-4">
                      <span className="relative grid size-11 shrink-0 place-items-center rounded-xl bg-[linear-gradient(135deg,#6b5cff,#2f6fed)] text-white shadow-[var(--shadow-glow)] sm:hidden">
                        <Icon className="size-5" aria-hidden />
                      </span>
                      <h3 className="mr-auto self-center font-display text-[1.2rem] leading-tight font-bold tracking-tight text-ink-900 sm:self-auto sm:text-[1.3rem]">
                        {step.title}
                      </h3>
                      <span className="font-display text-3xl leading-none font-bold text-transparent sm:text-4xl [-webkit-text-stroke:1px_rgb(47_111_237/0.25)]">
                        {step.n}
                      </span>
                    </div>
                    <p className="mt-2.5 text-[0.95rem] leading-relaxed text-slate-600">{step.body}</p>
                    <div className="mt-5 h-28 rounded-2xl sm:mt-6 bg-[linear-gradient(160deg,var(--color-canvas),var(--color-mist))] p-3 ring-1 ring-line/70">
                      <Visual />
                    </div>
                    <p className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-mint-600">
                      <Check className="size-3.5" strokeWidth={3} aria-hidden />
                      {STEP_NOTES[i]}
                    </p>
                  </SpotlightCard>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
