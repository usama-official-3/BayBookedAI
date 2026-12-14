"use client";

import type { CSSProperties, ReactNode } from "react";
import { motion } from "motion/react";
import { Grid3X3, Mic, MicOff, Phone, PhoneOff, Plus, UserRound, Video, Volume2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { SHOP } from "@/content/v2";

export type Layout = "wide" | "tall";
export type SceneProps = { t: number; layout: Layout };

export const EASE = [0.16, 1, 0.3, 1] as const;

/** 0→1 progress of t between a and b. */
export const prog = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

export const fmt = (s: number) => {
  const v = Math.max(0, Math.floor(s));
  return `${String(Math.floor(v / 60)).padStart(2, "0")}:${String(v % 60).padStart(2, "0")}`;
};

/** Absolutely positioned box in design-canvas pixels. */
export function Pos({
  x,
  y,
  w,
  h,
  children,
  className,
  style,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div className={cn("absolute", className)} style={{ left: x, top: y, width: w, height: h, ...style }}>
      {children}
    </div>
  );
}

/** Shows/hides on a boolean, so scrubbing works in both directions. */
export function Show({
  when,
  children,
  y = 14,
  x = 0,
  scale = 1,
  delay = 0,
  className,
  style,
}: {
  when: boolean;
  children: ReactNode;
  y?: number;
  x?: number;
  scale?: number;
  delay?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <motion.div
      className={className}
      style={style}
      initial={false}
      animate={when ? { opacity: 1, y: 0, x: 0, scale: 1 } : { opacity: 0, y, x, scale }}
      transition={{ duration: 0.55, delay: when ? delay : 0, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/* ---------- The customer's phone screen ---------- */

export type CallState = "calling" | "ringing" | "noanswer" | "connecting" | "connected" | "ended";

const STATE_LABEL: Record<CallState, string> = {
  calling: "calling…",
  ringing: "ringing…",
  noanswer: "no answer…",
  connecting: "connecting…",
  connected: "",
  ended: "Call ended",
};

export function CallScreen({ state, seconds = 0 }: { state: CallState; seconds?: number }) {
  const live = state === "connected";
  const ringing = state === "calling" || state === "ringing";
  return (
    <div className="absolute inset-0 flex flex-col bg-[linear-gradient(180deg,#1d2a40_0%,#101827_55%,#0a0f19_100%)] px-6 pt-20 pb-10 text-white">
      <div className="flex flex-col items-center text-center">
        <div className="relative grid size-[5.5rem] place-items-center">
          {ringing ? (
            <>
              <span className="v2-pulse absolute inset-0 rounded-full bg-white/20" />
              <span className="v2-pulse absolute inset-0 rounded-full bg-white/15 [animation-delay:0.6s]" />
            </>
          ) : null}
          <span className="relative grid size-[5.5rem] place-items-center rounded-full bg-[linear-gradient(145deg,#6b7a93,#3c4659)] text-[1.7rem] font-semibold">
            RA
          </span>
        </div>
        <p className="mt-5 text-[1.55rem] leading-tight font-medium tracking-tight">{SHOP.name}</p>
        <p className={cn("mt-1.5 text-[0.95rem]", state === "noanswer" ? "text-[#ff8a80]" : "text-white/60")}>
          {live ? fmt(seconds) : STATE_LABEL[state]}
        </p>
      </div>

      <div className="mt-auto grid grid-cols-3 gap-x-5 gap-y-5 px-1">
        {[
          { icon: live ? MicOff : Mic, label: "mute" },
          { icon: Grid3X3, label: "keypad" },
          { icon: Volume2, label: "audio" },
          { icon: Plus, label: "add call" },
          { icon: Video, label: "FaceTime" },
          { icon: UserRound, label: "contacts" },
        ].map(({ icon: Icon, label }) => (
          <div key={label} className="flex flex-col items-center gap-1.5">
            <span className="grid size-[3.7rem] place-items-center rounded-full bg-white/[0.13]">
              <Icon className="size-6" aria-hidden />
            </span>
            <span className="text-[0.7rem] text-white/80">{label}</span>
          </div>
        ))}
        <div className="col-start-2 mt-3 flex justify-center">
          <span className={cn("grid size-[3.9rem] place-items-center rounded-full", state === "ended" ? "bg-white/20" : "bg-[#ff3b30]")}>
            {state === "ended" ? <Phone className="size-6" aria-hidden /> : <PhoneOff className="size-6" aria-hidden />}
          </span>
        </div>
      </div>
    </div>
  );
}

/** Soft stage lighting shared by all scenes. */
export function StageBackdrop({ tint = "rgb(57 120 246 / 0.22)" }: { tint?: string }) {
  return (
    <>
      <div className="v2-grid absolute inset-0" />
      <div
        className="absolute top-[-30%] left-1/2 size-[70%] -translate-x-1/2 rounded-full"
        style={{ background: `radial-gradient(closest-side, ${tint}, transparent)` }}
      />
    </>
  );
}
