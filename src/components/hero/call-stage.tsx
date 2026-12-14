"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import {
  AudioLines,
  CalendarCheck,
  Car,
  Check,
  Mail,
  MessageSquareText,
  PhoneIncoming,
} from "lucide-react";
import { Waveform } from "@/components/ui/waveform";
import { CALL_STEPS, DEMO_CALL } from "@/content/site";
import { cn } from "@/lib/cn";
import { useCallTimeline } from "./use-call-timeline";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Card enter/exit — transform + opacity only (cheap to animate). */
const pop = {
  initial: { opacity: 0, y: 14, scale: 0.95 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, scale: 0.97, transition: { duration: 0.2 } },
  transition: { duration: 0.5, ease: EASE },
};

/** Workshop video behind the receptionist: lazy, muted, pauses off-screen. */
function StageVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const inView = useInView(ref, { amount: 0.15 });
  const reduce = useReducedMotion();

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (inView && !reduce) v.play().catch(() => {});
    else v.pause();
  }, [inView, reduce]);

  return (
    <video
      ref={ref}
      className="absolute inset-0 h-full w-full object-cover"
      muted
      loop
      playsInline
      preload="none"
      poster="/video/stage-workshop-poster.jpg"
      aria-hidden
    >
      <source src="/video/stage-workshop.mp4" type="video/mp4" />
    </video>
  );
}

export function CallStage() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.2 });
  const t = useCallTimeline(inView);

  const messages = DEMO_CALL.transcript.slice(0, t.messagesShown);
  const visible = messages.slice(-3);
  const aiSpeaking = t.inCall && messages.at(-1)?.from === "ai";

  return (
    <div
      ref={ref}
      className="relative mx-auto aspect-[3/5] w-full max-w-[26rem] min-[381px]:aspect-[3/4.3] sm:aspect-[5/6] sm:max-w-[31rem] lg:max-w-[32rem] xl:max-w-[35rem]"
    >
      {/* Soft brand glow under the stage (static gradient, no filter) */}
      <div
        className="pointer-events-none absolute inset-[-14%] -z-10 bg-[radial-gradient(closest-side,rgb(47_111_237/0.22),rgb(107_92_255/0.1)_55%,transparent)]"
        aria-hidden
      />

      {/* ---------- Layer 1: workshop video frame ---------- */}
      <div className="absolute inset-0 overflow-hidden rounded-[2rem] bg-[#e9eef8] dark:bg-ink-800 shadow-[0_40px_90px_-40px_rgb(31_64_160/0.45)] ring-1 ring-ink-900/5">
        <StageVideo />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(255_255_255/0.5)_0%,rgb(238_244_255/0.38)_45%,rgb(47_111_237/0.22)_100%)] dark:bg-[linear-gradient(180deg,rgb(7_13_26/0.6)_0%,rgb(11_18_34/0.45)_45%,rgb(47_111_237/0.28)_100%)]" />
        <div className="absolute inset-0 rounded-[2rem] ring-1 ring-white/40 ring-inset dark:ring-white/10" />
      </div>

      {/* ---------- Layer 2: receptionist card ---------- */}
      <div className="absolute top-[11%] right-[9%] bottom-[37%] left-[9%] overflow-hidden rounded-[1.5rem] border-[5px] sm:top-[8%] sm:right-[12%] sm:bottom-[25%] sm:left-[12%] border-surface bg-surface shadow-[0_30px_60px_-24px_rgb(11_18_33/0.5)]">
        <Image
          src="/images/receptionist.jpg"
          alt="BayBookedAI receptionist with a headset at an auto repair shop front desk"
          fill
          preload
          sizes="(min-width: 1280px) 26rem, (min-width: 640px) 23rem, 70vw"
          className="object-cover object-[50%_28%]"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink-950/30 to-transparent" />
        <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-surface/95 px-2.5 py-1 text-[0.65rem] font-semibold text-ink-900 shadow-sm">
          <span className={cn("size-1.5 rounded-full", t.inCall ? "bg-red-500 motion-safe:animate-blink" : "bg-mint-500")} />
          {t.inCall ? "On a call" : "Ready"}
        </span>
      </div>

      {/* ---------- Layer 3: live call UI ---------- */}

      {/* Live transcript */}
      <div className="absolute inset-x-[4%] bottom-[3%] z-10">
        <div className="float-card rounded-2xl p-3 sm:p-4">
          <div className="mb-2.5 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-[0.66rem] font-semibold tracking-[0.12em] whitespace-nowrap text-slate-500 uppercase">
              <AudioLines className="size-3.5 text-brand-500" aria-hidden />
              Live transcript
            </span>
            <Waveform bars={14} active={aiSpeaking} className="h-4" />
          </div>
          <ul className="flex min-h-[4.6rem] flex-col justify-end gap-1.5 max-sm:[&>li:nth-last-child(n+3)]:hidden sm:min-h-[7.2rem]" aria-live="polite">
            <AnimatePresence initial={false} mode="popLayout">
              {t.ringing ? (
                <motion.li key="ringing" {...pop} className="pb-6 text-center text-xs text-slate-500">
                  Incoming call — AI is picking up…
                </motion.li>
              ) : (
                visible.map((m) => (
                  <motion.li
                    key={m.text}
                    layout="position"
                    {...pop}
                    className={cn(
                      "max-w-[92%] rounded-2xl px-3 py-1.5 text-[0.7rem] leading-snug min-[381px]:text-[0.74rem] sm:text-[0.8rem]",
                      m.from === "ai"
                        ? "self-start rounded-bl-md bg-[linear-gradient(110deg,#2f6fed,#6b5cff)] text-white"
                        : "self-end rounded-br-md bg-slate-100 text-ink-900",
                    )}
                  >
                    <span className="mr-1.5 text-[0.6rem] font-bold tracking-wider uppercase opacity-70">
                      {m.from === "ai" ? "AI" : "Caller"}
                    </span>
                    {m.text}
                  </motion.li>
                ))
              )}
            </AnimatePresence>
          </ul>
        </div>
      </div>

      {/* Call status pill — top left */}
      <div className="absolute top-[2.5%] left-[3%] z-20 sm:-left-6 lg:-left-8 xl:-left-12">
        <div className="float-card flex items-center gap-3 rounded-full py-2 pr-4 pl-2">
          <span className="relative grid size-9 place-items-center rounded-full bg-[linear-gradient(135deg,#34d399,#059669)] text-white sm:size-10">
            {t.ringing ? (
              <>
                <span className="absolute inset-0 rounded-full bg-mint-500/50 motion-safe:animate-ring" />
                <span className="absolute inset-0 rounded-full bg-mint-500/30 [animation-delay:0.7s] motion-safe:animate-ring" />
              </>
            ) : null}
            <PhoneIncoming className="relative size-4" strokeWidth={2.5} aria-hidden />
          </span>
          <span className="min-w-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={t.ringing ? "ring" : t.ended ? "end" : "live"}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="block text-[0.78rem] font-semibold text-ink-900 sm:text-sm"
              >
                {t.ringing ? "Incoming call…" : t.ended ? "Call completed" : `AI answered in ${DEMO_CALL.answeredIn}`}
              </motion.span>
            </AnimatePresence>
            <span className="flex items-center gap-1.5 text-[0.68rem] text-slate-500 sm:text-xs">
              {t.inCall ? <span className="size-1.5 rounded-full bg-red-500 motion-safe:animate-blink" /> : null}
              {DEMO_CALL.caller} · {t.ringing ? DEMO_CALL.number : t.timer}
            </span>
          </span>
        </div>
      </div>

      {/* Confirmation toast — top right */}
      <div className="absolute top-[17%] right-[3%] z-20 hidden sm:top-[5%] sm:block sm:-right-4 lg:-right-6 xl:-right-10">
        <AnimatePresence>
          {t.confirmed ? (
            <motion.div {...pop} className="float-card w-[11.5rem] rounded-2xl p-3 sm:w-[13rem]">
              <p className="flex items-center gap-2 text-xs font-semibold text-ink-900 sm:text-[0.8rem]">
                <span className="grid size-7 place-items-center rounded-full bg-brand-50 text-brand-500">
                  <MessageSquareText className="size-3.5" aria-hidden />
                </span>
                Confirmation sent
              </p>
              <p className="mt-1.5 flex items-center gap-3 pl-9 text-[0.68rem] text-slate-500 sm:text-xs">
                <span className="inline-flex items-center gap-1">
                  <Check className="size-3 text-mint-600" strokeWidth={3} aria-hidden /> Text
                </span>
                <span className="inline-flex items-center gap-1">
                  <Mail className="size-3 text-mint-600" aria-hidden /> Email
                </span>
              </p>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Call progress checklist — right (the 4 steps from the original card, now live) */}
      <div className="absolute top-[30%] -right-4 z-20 hidden md:block lg:hidden xl:block xl:-right-16 2xl:-right-20">
        <div className="float-card w-[13.5rem] rounded-2xl p-3.5 motion-safe:animate-float">
          <p className="mb-2.5 flex items-center justify-between text-[0.66rem] font-semibold tracking-[0.12em] text-slate-500 uppercase">
            AI Receptionist
            <span className="inline-flex items-center gap-1 rounded-full bg-mint-500/10 px-2 py-0.5 text-[0.6rem] text-mint-600">
              <span className="size-1.5 rounded-full bg-mint-500 motion-safe:animate-blink" />
              Live
            </span>
          </p>
          <ol className="flex flex-col gap-2">
            {CALL_STEPS.map((s, i) => {
              const done = i < t.stepsDone;
              const active = i === t.stepsDone && !t.ringing;
              return (
                <li key={s} className="flex items-center gap-2.5 text-[0.75rem] leading-tight">
                  <span
                    className={cn(
                      "grid size-5 shrink-0 place-items-center rounded-full border transition-colors duration-500",
                      done
                        ? "border-mint-500 bg-mint-500 text-white"
                        : active
                          ? "border-brand-400 text-brand-500"
                          : "border-slate-200 text-transparent",
                    )}
                  >
                    {done ? (
                      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 18 }}>
                        <Check className="size-3" strokeWidth={3.5} aria-hidden />
                      </motion.span>
                    ) : active ? (
                      <span className="size-1.5 rounded-full bg-brand-500 motion-safe:animate-blink" />
                    ) : null}
                  </span>
                  <span className={cn("transition-colors duration-500", done ? "font-medium text-ink-900" : "text-slate-400")}>
                    {s}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Action card: vehicle captured → appointment booked — left */}
      <div className="absolute top-[44%] right-[3%] z-20 sm:top-[42%] sm:right-auto sm:left-[3%] sm:-left-8 lg:top-[38%] lg:-left-10 xl:-left-16 2xl:-left-20">
        <AnimatePresence mode="wait">
          {t.booked ? (
            <motion.div key="booked" {...pop} className="float-card relative w-[10.5rem] rounded-2xl p-2.5 sm:w-[13.5rem] sm:p-3.5">
              <p className="flex items-center gap-2 text-[0.72rem] font-semibold text-mint-600 sm:text-xs">
                <CalendarCheck className="size-4" aria-hidden />
                Appointment booked
              </p>
              <p className="mt-1.5 font-display text-base font-bold text-ink-900 sm:text-lg">{DEMO_CALL.booking.time}</p>
              <p className="text-[0.7rem] text-slate-500 sm:text-xs">
                {DEMO_CALL.booking.day} · {DEMO_CALL.booking.bay}
              </p>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <motion.span
                  key={i}
                  className="absolute top-3 right-4 size-1.5 rounded-full"
                  style={{ background: ["#10b981", "#2f6fed", "#6b5cff", "#0ea5e9", "#fbbf24", "#10b981"][i] }}
                  initial={{ x: 0, y: 0, opacity: 1 }}
                  animate={{
                    x: [0, [18, -14, 24, -8, 10, -20][i]],
                    y: [0, [-16, -20, 4, -26, 14, 6][i]],
                    opacity: [1, 0],
                  }}
                  transition={{ duration: 0.9, delay: 0.25, ease: "easeOut" }}
                  aria-hidden
                />
              ))}
            </motion.div>
          ) : t.vehicleCaptured ? (
            <motion.div key="vehicle" {...pop} className="float-card w-[10.5rem] rounded-2xl p-2.5 sm:w-[13.5rem] sm:p-3.5">
              <p className="flex items-center gap-2 text-[0.72rem] font-semibold text-brand-500 sm:text-xs">
                <Car className="size-4" aria-hidden />
                Vehicle captured
              </p>
              <p className="mt-1.5 font-display text-sm font-bold text-ink-900 sm:text-base">
                {DEMO_CALL.vehicle.year} {DEMO_CALL.vehicle.model}
              </p>
              <p className="text-[0.7rem] text-slate-500 sm:text-xs">{DEMO_CALL.vehicle.concern}</p>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
