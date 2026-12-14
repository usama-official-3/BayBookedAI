"use client";

import type { MouseEvent, ReactNode } from "react";
import { motion } from "motion/react";
import {
  BarChart3,
  CalendarCheck,
  Check,
  FileText,
  Mail,
  Mic,
  MoonStar,
  PhoneMissed,
  ShieldCheck,
  Voicemail,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { ALWAYS_ON_RULES, ANSWER_MODES } from "@/content/v2";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Fades and lifts its children in when scrolled into view. */
export function InView({ children, className, delay = 0, y = 24 }: { children: ReactNode; className?: string; delay?: number; y?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/* ---------------------------------------------------------------- compare */

const WITHOUT = [
  { icon: PhoneMissed, text: "The phone rings during a brake job — nobody can grab it." },
  { icon: Voicemail, text: "The caller hits voicemail and hangs up." },
  { icon: X, text: "They call the next shop on the list." },
  { icon: X, text: "You find out tomorrow — if you find out at all." },
];
const WITH = [
  { icon: Check, text: "Answered on the first ring — during the day, after hours, on weekends." },
  { icon: Check, text: "Name, vehicle, concern and email collected in a natural conversation." },
  { icon: Check, text: "Booked into a real open slot on your calendar. Never an invented time." },
  { icon: Check, text: "Confirmation emailed to the customer, and the booking shows up in your notifications." },
];

export function V2Compare() {
  return (
    <section className="relative px-5 py-20 sm:px-8 sm:py-28">
      <InView className="mx-auto max-w-3xl text-center">
        <p className="font-mono text-[12px] tracking-[0.22em] text-[#2f6fed] uppercase dark:text-[#7aa5ff]">The same call, two endings</p>
        <h2 className="mt-3 font-display text-[2rem] leading-[1.1] font-semibold tracking-[-0.03em] text-balance text-[#0b1221] sm:text-[2.8rem] dark:text-white">
          What happens when you can&apos;t pick up?
        </h2>
      </InView>

      <div className="mx-auto mt-12 grid max-w-[76rem] gap-5 md:grid-cols-2">
        <InView>
          <div className="h-full rounded-[1.6rem] border border-[#0e1726]/[0.08] bg-white/70 p-7 dark:border-white/[0.07] dark:bg-white/[0.02]">
            <p className="flex items-center gap-2 text-[13px] font-semibold tracking-[0.14em] text-[#0e1726]/45 uppercase dark:text-white/40">
              <PhoneMissed className="size-4" aria-hidden /> Without BayBookedAI
            </p>
            <ul className="mt-6 space-y-4">
              {WITHOUT.map(({ icon: Icon, text }, i) => (
                <motion.li
                  key={text}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.15 + i * 0.1, duration: 0.6, ease: EASE }}
                  className="flex gap-3 text-[15.5px] leading-snug text-[#0e1726]/60 dark:text-white/50"
                >
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[#ef4444]/10 text-[#dc2626] dark:text-[#f87171]">
                    <Icon className="size-3.5" aria-hidden />
                  </span>
                  {text}
                </motion.li>
              ))}
            </ul>
            <p className="mt-7 border-t border-[#0e1726]/[0.08] pt-5 font-display text-[1.15rem] font-semibold text-[#0e1726]/50 dark:border-white/[0.07] dark:text-white/40">Result: a lost job.</p>
          </div>
        </InView>

        <InView delay={0.12}>
          <div className="relative h-full overflow-hidden rounded-[1.6rem] p-px">
            <div className="v2-glow-border absolute -inset-[60%]" aria-hidden />
            <div className="relative h-full rounded-[calc(1.6rem-1px)] bg-white p-7 dark:bg-[#0a1222]">
              <p className="flex items-center gap-2 text-[13px] font-semibold tracking-[0.14em] text-[#2f6fed] uppercase dark:text-[#7aa5ff]">
                <ShieldCheck className="size-4" aria-hidden /> With BayBookedAI
              </p>
              <ul className="mt-6 space-y-4">
                {WITH.map(({ icon: Icon, text }, i) => (
                  <motion.li
                    key={text}
                    initial={{ opacity: 0, x: 12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.25 + i * 0.1, duration: 0.6, ease: EASE }}
                    className="flex gap-3 text-[15.5px] leading-snug text-[#0e1726]/85 dark:text-white/85"
                  >
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[#16a34a]/12 text-[#15803d] dark:text-[#4ade80]">
                      <Icon className="size-3.5" aria-hidden />
                    </span>
                    {text}
                  </motion.li>
                ))}
              </ul>
              <p className="mt-7 border-t border-[#0e1726]/[0.08] pt-5 font-display text-[1.15rem] font-semibold text-[#0b1221] dark:border-white/[0.08] dark:text-white">
                Result: a booked appointment.
              </p>
            </div>
          </div>
        </InView>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- features */

function Spot({ children, className }: { children: ReactNode; className?: string }) {
  const move = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
  };
  return (
    <div
      onMouseMove={move}
      className={cn(
        "group relative h-full overflow-hidden rounded-[1.6rem] border border-[#0e1726]/[0.08] bg-white p-6 transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgb(15_23_42/0.35)] sm:p-7 dark:border-white/[0.07] dark:bg-[#0a1222] dark:hover:shadow-[0_30px_60px_-30px_rgb(0_0_0/0.8)]",
        className,
      )}
    >
      <div className="v2-spot pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" aria-hidden />
      <div className="relative">{children}</div>
    </div>
  );
}

function CardHead({ icon: Icon, title, body }: { icon: typeof Mic; title: string; body: string }) {
  return (
    <>
      <span className="grid size-11 place-items-center rounded-2xl bg-[linear-gradient(140deg,#e8f0fe,#efeafe)] text-[#2f6fed] dark:bg-[linear-gradient(140deg,#12224a,#1d1a48)] dark:text-[#9cbcff]">
        <Icon className="size-5" aria-hidden />
      </span>
      <h3 className="mt-5 font-display text-[1.25rem] font-semibold tracking-[-0.01em] text-[#0b1221] dark:text-white">{title}</h3>
      <p className="mt-2 text-[14.5px] leading-relaxed text-[#0e1726]/60 dark:text-white/55">{body}</p>
    </>
  );
}

const chip = "rounded-full border border-[#0e1726]/[0.08] bg-[#f6f8fc] px-3 py-1 text-[12.5px] font-medium text-[#0e1726]/75 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-white/70";

export function V2Features() {
  return (
    <section className="relative px-5 py-20 sm:px-8 sm:py-28">
      <InView className="mx-auto max-w-3xl text-center">
        <p className="font-mono text-[12px] tracking-[0.22em] text-[#2f6fed] uppercase dark:text-[#7aa5ff]">Built for how shops really work</p>
        <h2 className="mt-3 font-display text-[2rem] leading-[1.1] font-semibold tracking-[-0.03em] text-balance text-[#0b1221] sm:text-[2.8rem] dark:text-white">
          Everything that happened in the film is a real feature.
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-[15.5px] leading-relaxed text-[#0e1726]/60 sm:text-[17px] dark:text-white/60">
          You choose when it answers, how it sounds and what it says. It handles the rest.
        </p>
      </InView>

      <div className="mx-auto mt-12 grid max-w-[76rem] gap-4 md:grid-cols-6">
        <InView className="md:col-span-4">
          <Spot>
            <CardHead icon={MoonStar} title="Answers when you can't" body="Staff first, AI only when nobody picks up — or just after hours, or every call. Switch it any time." />
            <div className="mt-5 flex flex-wrap gap-2">
              {ANSWER_MODES.map((m, i) => (
                <span key={m.label} className={cn(chip, i === 0 && "border-[#2f6fed]/40 bg-[#e8f0fe] text-[#1d4fb5] dark:border-[#7aa5ff]/40 dark:bg-[#7aa5ff]/10 dark:text-[#bcd3ff]")}>
                  {m.label}
                </span>
              ))}
            </div>
          </Spot>
        </InView>
        <InView className="md:col-span-2" delay={0.08}>
          <Spot>
            <CardHead icon={Mic} title="Your voice, your script" body="Pick from 17 voices across OpenAI, Google and Amazon, and write the instructions it follows." />
            <div className="mt-5 flex h-8 items-center gap-[3px]" aria-hidden>
              {Array.from({ length: 28 }, (_, i) => (
                <span
                  key={i}
                  className="wave-bar w-[3px] rounded-full bg-[#2f6fed]/70 dark:bg-[#7aa5ff]/70"
                  style={{ height: `${30 + ((i * 37) % 70)}%`, animationDuration: `${0.5 + ((i * 13) % 9) / 12}s` }}
                />
              ))}
            </div>
          </Spot>
        </InView>
        <InView className="md:col-span-2" delay={0.04}>
          <Spot>
            <CardHead icon={ShieldCheck} title="Never makes things up" body="Built-in rules apply to every call — they can't be switched off." />
            <ul className="mt-4 space-y-2">
              {ALWAYS_ON_RULES.slice(0, 3).map((r) => (
                <li key={r} className="flex gap-2 text-[13px] leading-snug text-[#0e1726]/70 dark:text-white/65">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-[#16a34a] dark:text-[#4ade80]" aria-hidden /> {r}
                </li>
              ))}
            </ul>
          </Spot>
        </InView>
        <InView className="md:col-span-2" delay={0.1}>
          <Spot>
            <CardHead icon={CalendarCheck} title="Books and confirms" body="Real open slots from your calendar, a confirmation email to the customer, and a reminder 24 hours before." />
            <div className="mt-5 space-y-2 text-[13px]">
              {[
                [Mail, "Confirmation email", "Delivered"],
                [CalendarCheck, "24-hour reminder", "Scheduled"],
              ].map(([Icon, label, state]) => {
                const I = Icon as typeof Mail;
                return (
                  <div key={label as string} className="flex items-center gap-2.5 rounded-xl bg-[#f6f8fc] px-3 py-2 dark:bg-white/[0.04]">
                    <I className="size-4 text-[#2f6fed] dark:text-[#9cbcff]" aria-hidden />
                    <span className="flex-1 text-[#0e1726]/80 dark:text-white/75">{label as string}</span>
                    <span className="text-[11.5px] font-semibold text-[#0d6b45] dark:text-[#4ade80]">{state as string}</span>
                  </div>
                );
              })}
            </div>
          </Spot>
        </InView>
        <InView className="md:col-span-2" delay={0.16}>
          <Spot>
            <CardHead icon={FileText} title="Every call on record" body="Recording, full transcript, what was collected and the booking result — for every call." />
            <div className="mt-5 space-y-1.5" aria-hidden>
              {[92, 70, 84, 56].map((w, i) => (
                <motion.span
                  key={i}
                  className={cn("block h-2 rounded-full", i % 2 ? "bg-[#0e1726]/10 dark:bg-white/10" : "bg-[#2f6fed]/25 dark:bg-[#7aa5ff]/25")}
                  initial={{ width: 0 }}
                  whileInView={{ width: `${w}%` }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + i * 0.12, duration: 0.8, ease: EASE }}
                />
              ))}
            </div>
          </Spot>
        </InView>
        <InView className="md:col-span-6" delay={0.06}>
          <Spot className="md:flex md:items-center md:gap-10">
            <div className="md:w-1/2">
              <CardHead icon={BarChart3} title="See what it's worth" body="Calls handled, calls the AI answered and missed calls it recovered — by day, for every location." />
              <p className="mt-4 flex gap-4 text-[12px] text-[#0e1726]/60 dark:text-white/55">
                <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-[#3978f6]" /> Incoming calls</span>
                <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-[#059669]" /> AI answered</span>
                <span className="opacity-70">Demo data</span>
              </p>
            </div>
            <div className="mt-6 flex h-28 flex-1 items-end gap-2 md:mt-0" aria-hidden>
              {[11, 14, 9, 16, 13, 7, 14].map((v, i) => (
                <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                  <div className="flex w-full items-end gap-1" style={{ height: 96 }}>
                    <motion.span
                      className="flex-1 rounded-t-md bg-[#3978f6]"
                      initial={{ height: 0 }}
                      whileInView={{ height: `${(v / 16) * 100}%` }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.2 + i * 0.06, duration: 0.8, ease: EASE }}
                    />
                    <motion.span
                      className="flex-1 rounded-t-md bg-[#059669]"
                      initial={{ height: 0 }}
                      whileInView={{ height: `${([6, 8, 5, 9, 7, 7, 9][i] / 16) * 100}%` }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.3 + i * 0.06, duration: 0.8, ease: EASE }}
                    />
                  </div>
                  <span className="text-[10.5px] text-[#0e1726]/45 dark:text-white/40">Dec {8 + i}</span>
                </div>
              ))}
            </div>
          </Spot>
        </InView>
      </div>
    </section>
  );
}
