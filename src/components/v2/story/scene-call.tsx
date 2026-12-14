"use client";

import { motion } from "motion/react";
import { PhoneIncoming, PhoneMissed, Wrench } from "lucide-react";
import { cn } from "@/lib/cn";
import { PhoneFrame, StatusBadge } from "@/components/v2/app-ui";
import { CALLER, SHOP } from "@/content/v2";
import { CallScreen, EASE, Pos, Show, StageBackdrop, type CallState, type SceneProps } from "./kit";

const RING_EVERY = 1.25;
const MISSED_AT = 5.4;

/** Scene 1 — the customer calls; the front desk can't pick up. */
export function SceneCall({ t, layout }: SceneProps) {
  const state: CallState = t < 0.9 ? "calling" : t < MISSED_AT ? "ringing" : "noanswer";
  const rings = Math.min(4, Math.max(0, Math.floor((t - 0.9) / RING_EVERY) + 1));
  const missed = t >= MISSED_AT;
  const wide = layout === "wide";

  const desk = (
    <div className="rounded-[1.6rem] border border-white/10 bg-[#0d1524]/95 p-5 text-white shadow-[0_30px_70px_-30px_rgb(0_0_0/0.9)]">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-white/50 uppercase">Front desk · {SHOP.location}</p>
        <StatusBadge tone={missed ? "danger" : "info"}>{missed ? "Missed" : "Ringing"}</StatusBadge>
      </div>
      <div className="mt-4 flex items-center gap-4">
        <span
          className={cn(
            "grid size-14 shrink-0 place-items-center rounded-2xl",
            missed ? "bg-[#3a1418] text-[#ff8a80]" : "bg-[#132a52] text-[#8fb4ff]",
          )}
        >
          {missed ? <PhoneMissed className="size-6" aria-hidden /> : <PhoneIncoming className={cn("size-6", !missed && t > 0.9 && "v2-shake")} aria-hidden />}
        </span>
        <div className="min-w-0">
          <p className="font-display text-lg font-semibold">{missed ? "Missed call" : "Incoming call"}</p>
          <p className="font-mono text-sm text-white/60">{CALLER.phone}</p>
        </div>
      </div>
      <div className="mt-5 flex items-center gap-2" aria-hidden>
        {[1, 2, 3, 4].map((r) => (
          <span key={r} className={cn("h-1.5 flex-1 rounded-full transition-colors duration-300", r <= rings ? (missed ? "bg-[#ff6b5e]" : "bg-[#3978f6]") : "bg-white/10")} />
        ))}
      </div>
      <p className="mt-2 text-xs text-white/45">{missed ? "No answer after 4 rings" : `Ring ${Math.max(1, rings)} of 4`}</p>
      <div className="mt-4 flex items-center gap-3 rounded-xl bg-white/[0.04] p-3">
        <Wrench className="size-4 shrink-0 text-[#fbbf24]" aria-hidden />
        <p className="text-[13px] leading-snug text-white/70">All advisors are with customers — 3 cars in the bays.</p>
      </div>
    </div>
  );

  if (wide) {
    return (
      <>
        <StageBackdrop />
        <Pos x={190} y={10}>
          <PhoneFrame>
            <CallScreen state={state} />
          </PhoneFrame>
        </Pos>
        {/* signal between phone and shop */}
        <svg className="absolute top-[300px] left-[500px]" width="150" height="20" aria-hidden>
          <line x1="0" y1="10" x2="150" y2="10" stroke={missed ? "#ff6b5e" : "#6b9bff"} strokeWidth="2" className={missed ? "" : "v2-dash"} strokeDasharray={missed ? "2 8" : undefined} />
        </svg>
        <Pos x={660} y={150} w={400}>
          <Show when={t > 0.4} x={24} y={0}>
            {desk}
          </Show>
        </Pos>
        <Pos x={660} y={520} w={400}>
          <Show when={missed} y={10}>
            <p className="text-sm text-[#0e1726]/60 dark:text-white/60">
              Normally that&apos;s a lost job. <span className="font-semibold text-[#0b1221] dark:text-white">Not today.</span>
            </p>
          </Show>
        </Pos>
      </>
    );
  }

  return (
    <>
      <StageBackdrop />
      <Pos x={60} y={6} style={{ transform: "scale(1)", transformOrigin: "top left" }}>
        <PhoneFrame>
          <CallScreen state={state} />
        </PhoneFrame>
      </Pos>
      <Pos x={20} y={466} w={380}>
        <motion.div initial={false} animate={{ opacity: t > 0.4 ? 1 : 0, y: t > 0.4 ? 0 : 20 }} transition={{ duration: 0.6, ease: EASE }}>
          {desk}
        </motion.div>
      </Pos>
    </>
  );
}
