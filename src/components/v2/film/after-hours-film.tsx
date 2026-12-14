"use client";

import Image from "next/image";
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useInView, useReducedMotion } from "motion/react";
import { Bell, CalendarDays, Check, Mail, Pause, Phone, PhoneForwarded, PhoneMissed, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/cn";
import { CALLER, SHOP } from "@/content/v2";
import { FILM_AUDIO, FILM_BEATS, FILM_DURATION, FILM_LINES, FILM_SCENES, type FilmSceneId } from "@/content/film";

const EASE = [0.16, 1, 0.3, 1] as const;
const DESIGN = { wide: { w: 1280, h: 720 }, tall: { w: 405, h: 720 } } as const;
type Layout = keyof typeof DESIGN;

const CALL_START = FILM_SCENES.find((s) => s.id === "connected")!.start;

function sceneAt(time: number) {
  let i = 0;
  for (let k = 0; k < FILM_SCENES.length; k++) if (time >= FILM_SCENES[k].start) i = k;
  return FILM_SCENES[i];
}

/** Scenes that share one set of visuals, so they don't remount between beats. */
function groupOf(id: FilmSceneId) {
  if (id === "ring" || id === "missed" || id === "forward") return "phone";
  if (id === "connected" || id === "collect" || id === "slot" || id === "confirmed") return "call";
  return id;
}

function lineAt(time: number) {
  return FILM_LINES.find((l) => time >= l.start && time < l.end + 0.5);
}

/* ---------------------------------------------------------------- pieces */

/** Headline whose words rise in one by one. */
function Kinetic({ text, className, delay = 0, stagger = 0.07 }: { text: string; className?: string; delay?: number; stagger?: number }) {
  return (
    <span className={className} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: "105%", opacity: 0, filter: "blur(8px)" }}
            animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
            transition={{ duration: 0.8, delay: delay + i * stagger, ease: EASE }}
            aria-hidden
          >
            {w}&nbsp;
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/** Big centred waveform. Bars animate in CSS, so they stay smooth at any frame rate. */
const BigWave = memo(function BigWave({ active, bars = 96, height = 120, tone = "#7dd3fc", className }: { active: boolean; bars?: number; height?: number; tone?: string; className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-[3px]", className)} style={{ height }} aria-hidden>
      {Array.from({ length: bars }, (_, i) => {
        const x = i / (bars - 1);
        const env = 0.25 + 0.75 * Math.pow(Math.sin(Math.PI * x), 1.4) * (0.6 + 0.4 * Math.abs(Math.sin(i * 0.9)));
        return (
          <span
            key={i}
            className="v2-film-bar w-[3px] shrink-0 rounded-full"
            style={{
              height: `${Math.max(6, env * 100)}%`,
              background: tone,
              opacity: 0.55 + env * 0.45,
              animationDuration: `${0.42 + ((i * 37) % 23) / 40}s`,
              animationDelay: `${-((i * 53) % 17) / 20}s`,
              animationName: active ? undefined : "none",
              transform: active ? undefined : "scaleY(0.06)",
            }}
          />
        );
      })}
    </div>
  );
});

/** Caption with the spoken word highlighted as the line plays. */
function Caption({ time, layout }: { time: number; layout: Layout }) {
  const line = lineAt(time);
  return (
    <div className={cn("absolute inset-x-0 flex justify-center px-10 text-center", layout === "wide" ? "bottom-[92px]" : "bottom-[86px] px-6")}>
      <AnimatePresence mode="wait">
        {line ? (
          <motion.p
            key={line.id}
            initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
            transition={{ duration: 0.45, ease: EASE }}
            className={cn("max-w-[62rem] font-display font-medium tracking-[-0.01em]", layout === "wide" ? "text-[2.1rem] leading-tight" : "text-[1.45rem] leading-snug")}
          >
            {(() => {
              const words = line.text.split(" ");
              const p = Math.min(1, Math.max(0, (time - line.start) / (line.end - line.start)));
              const lit = Math.ceil(p * words.length);
              return words.map((w, i) => (
                <span
                  key={i}
                  className="transition-colors duration-200"
                  style={{ color: i < lit ? (line.speaker === "ai" ? "#7dd3fc" : "#ffffff") : "rgb(255 255 255 / 0.38)" }}
                >
                  {w}{" "}
                </span>
              ));
            })()}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function Reveal({ when, children, className, y = 16 }: { when: boolean; children: ReactNode; className?: string; y?: number }) {
  return (
    <motion.div
      className={className}
      initial={false}
      animate={{ opacity: when ? 1 : 0, y: when ? 0 : y, filter: when ? "blur(0px)" : "blur(6px)" }}
      transition={{ duration: 0.6, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/* ---------------------------------------------------------------- backdrops */

type Bg = "night" | "workshop" | "studio";
function bgFor(id: FilmSceneId): Bg {
  if (id === "open" || id === "tagline") return "night";
  if (id === "ring" || id === "missed" || id === "forward" || id === "email" || id === "alert") return "workshop";
  return "studio";
}

const Backdrop = memo(function Backdrop({ id, playing }: { id: FilmSceneId; playing: boolean }) {
  const bg = bgFor(id);
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (playing && bg === "workshop") v.play().catch(() => {});
    else v.pause();
  }, [playing, bg]);
  const dim = id === "missed" || id === "forward" ? 0.78 : id === "email" || id === "alert" ? 0.62 : 0.5;
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#050b18]">
      <motion.div className="absolute inset-0" initial={false} animate={{ opacity: bg === "night" ? 1 : 0 }} transition={{ duration: 1 }}>
        <Image src="/images/shop-night.jpg" alt="" fill sizes="1280px" className={cn("object-cover", id === "tagline" ? "scale-110 blur-[2px]" : "v2-film-push")} />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(5_11_24/0.85)_0%,rgb(5_11_24/0.45)_55%,rgb(5_11_24/0.2)_100%)]" />
      </motion.div>
      <motion.div className="absolute inset-0" initial={false} animate={{ opacity: bg === "workshop" ? 1 : 0 }} transition={{ duration: 1 }}>
        <video
          ref={video}
          src="/video/stage-workshop.mp4"
          poster="/video/stage-workshop-poster.jpg"
          muted
          loop
          playsInline
          preload="metadata"
          className="absolute inset-0 size-full scale-105 object-cover"
        />
        <motion.div className="absolute inset-0 bg-[#06101f]" initial={false} animate={{ opacity: dim }} transition={{ duration: 0.8 }} />
      </motion.div>
      <motion.div
        className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_40%,#123a7a_0%,#0a1b3d_45%,#050b18_100%)]"
        initial={false}
        animate={{ opacity: bg === "studio" ? 1 : 0 }}
        transition={{ duration: 1 }}
      />
      <div className="v2-film-vignette absolute inset-0" />
    </div>
  );
});

/* ---------------------------------------------------------------- scenes */

function OpenScene({ layout }: { layout: Layout }) {
  const wide = layout === "wide";
  return (
    <div className={cn("absolute inset-0 flex flex-col justify-center", wide ? "px-20" : "px-7")}>
      <motion.span
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE }}
        className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-[14px] text-white/80 backdrop-blur"
      >
        <span className="size-2 rounded-full bg-[#f59e0b]" /> 6:42 PM · {SHOP.name} is closed
      </motion.span>
      <h3 className={cn("max-w-[48rem] font-display font-semibold tracking-[-0.035em] text-white", wide ? "text-[4.6rem] leading-[1.02]" : "text-[2.6rem] leading-[1.05]")}>
        <Kinetic text="Every missed call is a lost opportunity." delay={0.25} />
      </h3>
    </div>
  );
}

function PhoneScene({ id, t, layout }: { id: FilmSceneId; t: number; layout: Layout }) {
  const wide = layout === "wide";
  const missed = id === "missed";
  const forwarded = id === "forward";
  const copy = id === "ring" ? ["Mike's check engine light", "just came on."] : missed ? ["The shop is closed.", "Nobody picks up."] : ["So BayBookedAI", "does."];
  return (
    <div className="absolute inset-0">
      {/* Story line */}
      <div className={cn("absolute", wide ? "top-1/2 left-20 w-[42rem] -translate-y-1/2" : "inset-x-7 top-12 text-center")}>
        <AnimatePresence mode="wait">
          <motion.h3
            key={id}
            initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -12, filter: "blur(6px)" }}
            transition={{ duration: 0.6, ease: EASE }}
            className={cn("font-display font-semibold tracking-[-0.03em] text-white", wide ? "text-[3.2rem] leading-[1.05]" : "text-[1.9rem] leading-[1.1]")}
          >
            {copy[0]}
            <br />
            <span className={forwarded ? "text-[#7dd3fc]" : "text-white/60"}>{copy[1]}</span>
          </motion.h3>
        </AnimatePresence>
      </div>

      {/* Phone */}
      <motion.div
        initial={{ y: 80, opacity: 0, rotate: 4 }}
        animate={{ y: 0, opacity: 1, rotate: 0 }}
        transition={{ duration: 0.9, ease: EASE }}
        className={cn("absolute", wide ? "top-[44px] right-[130px] h-[580px] w-[290px]" : "top-[190px] left-1/2 -ml-[130px] h-[500px] w-[260px]")}
      >
        <div className="relative size-full rounded-[3rem] border border-white/15 bg-[#0b1324] p-[10px] shadow-[0_50px_120px_-30px_rgb(0_0_0/0.9),inset_0_0_0_1px_rgb(255_255_255/0.06)]">
          <div className="relative flex size-full flex-col items-center overflow-hidden rounded-[2.4rem] bg-[linear-gradient(180deg,#1e4a8a_0%,#0f2a55_45%,#0a1838_100%)] pt-6 text-white">
            <div className="flex w-full items-center justify-between px-6 text-[12px] font-semibold">
              <span>6:42</span>
              <span className="h-6 w-24 rounded-full bg-black" />
              <span className="opacity-80">•••</span>
            </div>
            <div className="relative mt-14 grid size-28 place-items-center">
              {!missed && !forwarded ? (
                <>
                  <span className="v2-pulse absolute inset-0 rounded-full bg-white/20" />
                  <span className="v2-pulse absolute inset-0 rounded-full bg-white/10 [animation-delay:0.7s]" />
                </>
              ) : null}
              <span className={cn("relative grid size-28 place-items-center rounded-full bg-[linear-gradient(160deg,#8aa4c8,#4b6588)] font-display text-[2.6rem] font-medium transition-opacity duration-500", forwarded && "opacity-60")}>
                MR
              </span>
            </div>
            <p className="mt-6 font-display text-[1.7rem] font-semibold">{CALLER.name}</p>
            <AnimatePresence mode="wait">
              <motion.p
                key={id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className={cn("mt-1 px-6 text-center text-[1.05rem]", missed ? "text-[#ff8a80]" : forwarded ? "text-white/85" : "text-white/70")}
              >
                {id === "ring" ? "Incoming call…" : missed ? "Missed call" : "Call forwarded to BayBookedAI"}
              </motion.p>
            </AnimatePresence>
            <div className="mt-auto mb-14 flex h-16 w-full items-center justify-center gap-16">
              <AnimatePresence mode="popLayout" initial={false}>
                {id === "ring" ? (
                  <motion.div key="btns" className="flex gap-16" exit={{ opacity: 0, scale: 0.8 }}>
                    <span className="grid size-16 place-items-center rounded-full bg-[#ff3b30]">
                      <Phone className="size-7 rotate-[135deg]" aria-hidden />
                    </span>
                    <span className={cn("grid size-16 place-items-center rounded-full bg-[#34c759]", t > 0.6 && "v2-shake")}>
                      <Phone className="size-7" aria-hidden />
                    </span>
                  </motion.div>
                ) : missed ? (
                  <motion.span key="missed" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="grid size-16 place-items-center rounded-full bg-[#ff3b30]/20 text-[#ff8a80]">
                    <PhoneMissed className="size-7" aria-hidden />
                  </motion.span>
                ) : (
                  <motion.span
                    key="fwd"
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="relative grid size-16 place-items-center rounded-full bg-[#2f6fed] shadow-[0_0_40px_rgb(47_111_237/0.8)]"
                  >
                    <span className="v2-pulse absolute inset-0 rounded-full bg-[#2f6fed]/60" />
                    <PhoneForwarded className="relative size-7" aria-hidden />
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function CallHeader({ time, layout }: { time: number; layout: Layout }) {
  const line = lineAt(time);
  const speaking = line && time < line.end;
  const secs = Math.max(0, Math.floor(time - CALL_START));
  const wide = layout === "wide";
  return (
    <div className={cn("absolute inset-x-0 top-0 flex items-center justify-between", wide ? "px-12 pt-9" : "px-6 pt-7")}>
      <span className="flex items-center gap-2.5">
        <Image src="/images/shield-logo.png" alt="" width={wide ? 30 : 24} height={wide ? 30 : 24} />
        <span className={cn("font-display font-semibold text-white", wide ? "text-[18px]" : "text-[15px]")}>
          BayBooked<span className="text-[#60a5fa]">AI</span>
        </span>
        {wide ? <span className="text-[15px] text-white/55">/ Demo call</span> : null}
      </span>
      <span className="flex items-center gap-4">
        {wide && time >= FILM_SCENES[6].start ? (
          <span className="flex items-center gap-3">
            <BigWave active={!!speaking} bars={34} height={26} />
            <span className="w-20 text-[14px] text-[#7dd3fc]">{line?.speaker === "caller" ? "Listening" : "Speaking"}</span>
          </span>
        ) : null}
        <span className={cn("flex items-center gap-2 font-mono text-white", wide ? "text-[16px]" : "text-[13px]")}>
          <span className="size-2 rounded-full bg-[#34d399] shadow-[0_0_10px_#34d399]" />
          00:{String(secs).padStart(2, "0")}
        </span>
      </span>
    </div>
  );
}

function Field({ label, value, show }: { label: string; value: string; show: boolean }) {
  return (
    <Reveal when={show} className="border-b border-white/12 pb-3">
      <p className="text-[13px] text-[#7dd3fc]">{label}</p>
      <p className="mt-0.5 text-[1.3rem] font-medium text-white">{value}</p>
    </Reveal>
  );
}

function CallScene({ id, time, layout }: { id: FilmSceneId; time: number; layout: Layout }) {
  const wide = layout === "wide";
  const line = lineAt(time);
  const aiTalking = !!line && line.speaker === "ai" && time < line.end;
  const callerTalking = !!line && line.speaker === "caller" && time < line.end;
  const slotPicked = time >= 23.4;
  return (
    <div className="absolute inset-0">
      <CallHeader time={time} layout={layout} />
      <AnimatePresence mode="wait">
        {id === "connected" ? (
          <motion.div key="connected" className="absolute inset-0 flex flex-col items-center" exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE }}
              className={cn("font-display font-medium text-white", wide ? "mt-28 text-[2.4rem]" : "mt-28 text-[1.6rem]")}
            >
              AI Receptionist Connected
            </motion.p>
            <motion.div initial={{ scaleX: 0.2, opacity: 0 }} animate={{ scaleX: 1, opacity: 1 }} transition={{ duration: 1.1, ease: EASE, delay: 0.2 }} className={wide ? "mt-14 w-[80%]" : "mt-12 w-full px-6"}>
              <BigWave active={aiTalking} bars={wide ? 120 : 52} height={wide ? 150 : 110} />
            </motion.div>
            <p className="mt-8 text-[1.1rem] text-[#7dd3fc]">{aiTalking ? "Speaking" : "Connected"}</p>
          </motion.div>
        ) : id === "collect" ? (
          <motion.div key="collect" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            <div className={cn("absolute flex flex-col items-center", wide ? "top-[150px] left-[120px] w-[420px]" : "top-[96px] inset-x-0")}>
              <div className={cn("relative grid place-items-center", wide ? "size-52" : "size-28")}>
                <span className="absolute inset-0 rounded-full bg-[#2f6fed]/15 blur-2xl" />
                <span className="absolute inset-0 rounded-full border border-white/10" />
                <span className="absolute inset-[10%] rounded-full border border-white/10" />
                <span className={cn("relative grid place-items-center rounded-full bg-[linear-gradient(160deg,#8aa4c8,#4b6588)] font-display font-medium text-white", wide ? "size-36 text-[3.2rem]" : "size-20 text-[1.8rem]")}>MR</span>
              </div>
              <p className={cn("font-display font-semibold text-white", wide ? "mt-4 text-[1.5rem]" : "mt-2 text-[1.15rem]")}>{CALLER.name}</p>
              <p className="text-[14px] text-white/55">Caller · {CALLER.phone}</p>
              <BigWave active={callerTalking} bars={wide ? 48 : 30} height={wide ? 46 : 28} tone="#e2e8f0" className="mt-4" />
              <p className="mt-1 text-[12px] text-[#7dd3fc]">{callerTalking ? "Listening" : "On the line"}</p>
            </div>
            <div className={cn("absolute space-y-4", wide ? "top-[150px] right-[120px] w-[440px]" : "top-[330px] inset-x-8 space-y-2.5")}>
              <Field label="Customer" value={CALLER.name} show={time >= 15.5} />
              <Field label="Concern" value="Check engine light on" show={time >= 17.6} />
              <Field label="Service" value={CALLER.service} show={time >= 18.2} />
              <Field label="Vehicle" value={CALLER.vehicle} show={time >= 20.4} />
            </div>
          </motion.div>
        ) : id === "slot" ? (
          <motion.div
            key="slot"
            className={cn("absolute", wide ? "top-[130px] left-1/2 w-[620px] -translate-x-1/2" : "top-[110px] inset-x-5")}
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <div className="rounded-[1.6rem] bg-white p-7 text-[#0f172a] shadow-[0_40px_100px_-30px_rgb(0_0_0/0.8)]">
              <p className="flex items-center gap-2.5 font-display text-[1.6rem] font-semibold">
                <CalendarDays className="size-6 text-[#2f6fed]" aria-hidden /> Tuesday, December 15
              </p>
              <p className="mt-1 text-[15px] text-[#5c6b80]">
                {CALLER.service} · {CALLER.name}
              </p>
              <div className="mt-5 space-y-2.5">
                <div className="flex items-center justify-between rounded-xl border border-dashed border-[#e3e8f1] px-5 py-3 text-[#94a3b8]">
                  <span className="line-through">8:00 AM</span>
                  <span className="text-[13px]">Booked</span>
                </div>
                <motion.div
                  initial={false}
                  animate={{ backgroundColor: slotPicked ? "#2f6fed" : "#eef3fe", color: slotPicked ? "#ffffff" : "#0f172a", scale: slotPicked ? 1.02 : 1 }}
                  transition={{ duration: 0.45, ease: EASE }}
                  className="flex items-center justify-between rounded-xl px-5 py-4"
                >
                  <span className="text-[1.1rem] font-medium">Tomorrow</span>
                  <span className="font-display text-[2rem] font-semibold tracking-[-0.02em]">9:30 AM</span>
                </motion.div>
                <div className="flex items-center justify-between rounded-xl border border-[#e3e8f1] px-5 py-3 text-[#334155]">
                  <span>11:00 AM</span>
                  <span className="text-[13px] text-[#5c6b80]">Open</span>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="confirmed"
            className={cn("absolute", wide ? "top-[130px] left-1/2 w-[620px] -translate-x-1/2" : "top-[110px] inset-x-5")}
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <div className="rounded-[1.6rem] bg-white p-7 text-[#0f172a] shadow-[0_40px_100px_-30px_rgb(0_0_0/0.8)]">
              <p className="flex items-center gap-3 font-display text-[1.6rem] font-semibold">
                <span className="grid size-8 place-items-center rounded-full bg-[#16a34a] text-white">
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.3 }} />
                  </svg>
                </span>
                Appointment confirmed
              </p>
              <dl className="mt-4 divide-y divide-[#e3e8f1] text-[15px]">
                {[
                  [CALLER.name, CALLER.vehicle],
                  [CALLER.service, "Tue, Dec 15 · 9:30 AM"],
                  ["Status", "Confirmed"],
                ].map(([k, v], i) => (
                  <motion.div key={k} className="flex justify-between gap-4 py-3" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.12, duration: 0.5 }}>
                    <dt className="text-[#5c6b80]">{k}</dt>
                    <dd className={cn("text-right font-semibold", k === "Status" && "text-[#0d6b45]")}>{v}</dd>
                  </motion.div>
                ))}
              </dl>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <Caption time={time} layout={layout} />
    </div>
  );
}

function EmailScene({ t, layout }: { t: number; layout: Layout }) {
  const wide = layout === "wide";
  return (
    <motion.div
      className={cn("absolute", wide ? "top-1/2 left-1/2 w-[700px] -translate-x-1/2 -translate-y-1/2" : "top-[150px] inset-x-5")}
      initial={{ opacity: 0, y: 40, rotateX: 12 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 0.9, ease: EASE }}
      style={{ transformPerspective: 1200 }}
    >
      <div className="rounded-[1.6rem] bg-white p-7 text-[#0f172a] shadow-[0_50px_120px_-30px_rgb(0_0_0/0.85)]">
        <div className="flex flex-wrap items-center gap-2 text-[14px]">
          <span className="grid size-8 place-items-center rounded-lg bg-[#2f6fed] text-white">
            <Mail className="size-4" aria-hidden />
          </span>
          <b>{SHOP.name}</b>
          <span className="text-[#5c6b80]">to {CALLER.name}</span>
          <Reveal when={t >= 1.0} y={4} className="ml-auto">
            <span className="flex items-center gap-1 text-[13px] font-semibold text-[#0d6b45]">
              <Check className="size-4" aria-hidden /> Delivered
            </span>
          </Reveal>
        </div>
        <p className={cn("mt-4 border-b border-[#e3e8f1] pb-4 font-display font-semibold tracking-[-0.01em]", wide ? "text-[1.7rem]" : "text-[1.2rem]")}>[{SHOP.name}] Appointment confirmed</p>
        <p className={cn("mt-4 leading-relaxed text-[#334155]", wide ? "text-[1.15rem]" : "text-[0.98rem]")}>
          Hi Mike,
          <br />
          We&apos;ll see you Tuesday, Dec 15 at 9:30 AM for a check engine diagnostic on your {CALLER.vehicle}.
        </p>
        <p className="mt-4 text-[13px] text-[#5c6b80]">Demo email · nothing is actually sent</p>
      </div>
    </motion.div>
  );
}

function AlertScene({ layout }: { layout: Layout }) {
  const wide = layout === "wide";
  return (
    <div className="absolute inset-0">
      <motion.div
        className={cn("absolute", wide ? "top-[90px] left-1/2 w-[640px] -translate-x-1/2" : "top-[120px] inset-x-5")}
        initial={{ opacity: 0, y: -60, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 180, damping: 20 }}
      >
        <div className="rounded-[1.4rem] bg-white/95 p-5 text-[#0f172a] shadow-[0_40px_100px_-30px_rgb(0_0_0/0.85)] backdrop-blur">
          <div className="flex items-start gap-3.5">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#2f6fed] text-white">
              <Bell className="size-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <p className="font-display text-[1.25rem] font-semibold">New appointment booked</p>
                <p className="text-[12px] text-[#5c6b80]">BayBookedAI · just now</p>
              </div>
              <p className={cn("mt-1 text-[#334155]", wide ? "text-[1.05rem]" : "text-[0.95rem]")}>
                {CALLER.name} booked a check engine diagnostic for tomorrow at 9:30 AM.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
      <motion.div
        className={cn("absolute flex items-center gap-4", wide ? "bottom-20 left-20" : "bottom-16 inset-x-6")}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.8, ease: EASE }}
      >
        <span className="relative size-16 shrink-0 overflow-hidden rounded-full ring-2 ring-white/30">
          <Image src="/images/paul.jpg" alt="" fill sizes="64px" className="object-cover" />
        </span>
        <p className={cn("font-display font-semibold text-white", wide ? "text-[2rem] leading-tight" : "text-[1.3rem] leading-snug")}>
          Paul sees it before
          <br />
          <span className="text-white/60">he&apos;s even home.</span>
        </p>
      </motion.div>
    </div>
  );
}

function TaglineScene({ t, layout }: { t: number; layout: Layout }) {
  const wide = layout === "wide";
  const second = t >= 2.5;
  return (
    <div className={cn("absolute inset-0 flex flex-col justify-center", wide ? "px-20" : "px-7")}>
      <AnimatePresence mode="wait">
        {!second ? (
          <motion.div key="a" exit={{ opacity: 0, filter: "blur(10px)", y: -10 }} transition={{ duration: 0.5 }}>
            <h3 className={cn("font-display font-semibold tracking-[-0.035em] text-white", wide ? "text-[4.2rem] leading-[1.02]" : "text-[2.4rem] leading-[1.05]")}>
              <Kinetic text="Never miss another customer call." />
            </h3>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.8 }} className={cn("mt-4 text-white/70", wide ? "text-[1.35rem]" : "text-[1.05rem]")}>
              Your AI receptionist. Your appointments. Your business — always connected.
            </motion.p>
          </motion.div>
        ) : (
          <motion.h3
            key="b"
            className={cn("text-center font-display font-semibold tracking-[-0.035em] text-white", wide ? "text-[3.6rem] leading-[1.05]" : "text-[2.2rem] leading-[1.08]")}
          >
            <Kinetic text="Turn missed calls into" stagger={0.06} />
            <br />
            <span className="bg-[linear-gradient(100deg,#93c5fd,#60a5fa_45%,#a78bfa)] bg-clip-text text-transparent">
              <Kinetic text="booked appointments." delay={0.3} stagger={0.08} />
            </span>
          </motion.h3>
        )}
      </AnimatePresence>
    </div>
  );
}

function EndScene({ layout, onReplay }: { layout: Layout; onReplay: () => void }) {
  const wide = layout === "wide";
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center">
      <motion.div initial={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} transition={{ duration: 1, ease: EASE }} className="flex items-center gap-4">
        <Image src="/images/shield-logo.png" alt="" width={wide ? 84 : 56} height={wide ? 84 : 56} />
        <span className={cn("font-display font-bold tracking-[-0.03em] text-white", wide ? "text-[4rem]" : "text-[2.4rem]")}>
          BayBooked<span className="text-[#60a5fa]">AI</span>
        </span>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.7, ease: EASE }} className="mt-8 flex gap-3">
        <button type="button" onClick={onReplay} className="flex h-12 items-center gap-2 rounded-full border border-white/20 px-5 text-[15px] font-semibold text-white hover:bg-white/10">
          <RotateCcw className="size-4" aria-hidden /> Replay
        </button>
        <a href="#book-demo" className="flex h-12 items-center rounded-full bg-white px-6 text-[15px] font-semibold text-[#05080f] hover:bg-white/90">
          Book a demo
        </a>
      </motion.div>
    </div>
  );
}

/* ---------------------------------------------------------------- player */

export function AfterHoursFilm() {
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const inView = useInView(root, { amount: 0.2 });

  const [time, setTime] = useState(0);
  const timeRef = useRef(0);
  const [userPaused, setUserPaused] = useState(false);
  const [touched, setTouched] = useState(false);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(true);
  const [size, setSize] = useState<{ w: number; layout: Layout } | null>(null);

  const playing = inView && !userPaused && !ended && (!reduced || touched);
  const scene = sceneAt(time);
  const local = time - scene.start;

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const layout: Layout = w >= 640 ? "wide" : "tall";
      setSize({ w: layout === "wide" ? w : Math.min(w, 420), layout });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Clock: follows the audio while sound is on, otherwise its own timer.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    let paint = 0;
    let fixed = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      const next = timeRef.current + dt;
      // The film keeps its own clock; the soundtrack is nudged back if it drifts.
      const a = audio.current;
      if (!muted && a && !a.paused && !a.seeking && a.readyState >= 3 && now - fixed > 1200 && Math.abs(a.currentTime - next) > 0.35) {
        fixed = now;
        a.currentTime = next;
      }
      if (next >= FILM_DURATION) {
        timeRef.current = FILM_DURATION;
        setTime(FILM_DURATION);
        setEnded(true);
        return;
      }
      timeRef.current = next;
      if (now - paint > 80) {
        paint = now;
        setTime(next);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, muted]);

  // Audio follows play state and sound toggle.
  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    if (playing && !muted) {
      if (Math.abs(a.currentTime - timeRef.current) > 0.3) a.currentTime = timeRef.current;
      if (a.paused) a.play().catch(() => setMuted(true));
    } else if (!a.paused) a.pause();
  }, [playing, muted]);

  const seek = useCallback((to: number) => {
    timeRef.current = to;
    setTime(to);
    setEnded(to >= FILM_DURATION);
    if (audio.current) audio.current.currentTime = Math.min(to, FILM_DURATION - 0.05);
  }, []);

  const replay = () => {
    seek(0);
    setTouched(true);
    setUserPaused(false);
  };
  const toggle = () => {
    setTouched(true);
    if (ended) return replay();
    setUserPaused(playing);
  };
  const toggleSound = () => {
    setTouched(true);
    if (muted) {
      if (ended) seek(0);
      setUserPaused(false);
    }
    setMuted(!muted);
  };

  const design = size ? DESIGN[size.layout] : DESIGN.wide;
  const scale = size ? size.w / design.w : 1;
  const layout = size?.layout ?? "wide";
  const group = groupOf(scene.id);

  return (
    <MotionConfig reducedMotion="user">
      <div ref={root}>
        <audio ref={audio} src={FILM_AUDIO} preload="none" />
        <div ref={box} className="w-full">
          <div
            className="group/film relative mx-auto overflow-hidden rounded-[1.75rem] bg-[#050b18] shadow-[0_60px_140px_-50px_rgb(15_23_42/0.6),0_0_0_1px_rgb(255_255_255/0.08)] dark:shadow-[0_60px_160px_-40px_rgb(47_111_237/0.45),0_0_0_1px_rgb(255_255_255/0.08)]"
            style={{ width: size?.w ?? "100%", height: size ? design.h * scale : undefined, aspectRatio: size ? undefined : "16 / 9" }}
          >
            {size ? (
              <div className="absolute top-0 left-0 origin-top-left" style={{ width: design.w, height: design.h, transform: `scale(${scale})` }}>
                <Backdrop id={scene.id} playing={playing} />
                <AnimatePresence mode="sync">
                  <motion.div
                    key={group}
                    className="absolute inset-0"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6 }}
                  >
                    {group === "open" ? <OpenScene layout={layout} /> : null}
                    {group === "phone" ? <PhoneScene id={scene.id} t={local} layout={layout} /> : null}
                    {group === "call" ? <CallScene id={scene.id} time={time} layout={layout} /> : null}
                    {group === "email" ? <EmailScene t={local} layout={layout} /> : null}
                    {group === "alert" ? <AlertScene layout={layout} /> : null}
                    {group === "tagline" ? <TaglineScene t={local} layout={layout} /> : null}
                    {group === "end" ? <EndScene layout={layout} onReplay={replay} /> : null}
                  </motion.div>
                </AnimatePresence>
              </div>
            ) : null}

            {/* Big play button before the first play (reduced motion) */}
            {!playing && !touched && reduced ? (
              <button type="button" onClick={toggle} aria-label="Play the film" className="absolute inset-0 grid place-items-center bg-black/30">
                <span className="grid size-20 place-items-center rounded-full bg-white text-[#05080f] shadow-2xl">
                  <Play className="ml-1 size-8 fill-current" aria-hidden />
                </span>
              </button>
            ) : null}

            {/* Overlay controls */}
            <div className="absolute inset-x-0 bottom-0 flex items-center gap-2.5 bg-gradient-to-t from-black/60 to-transparent px-4 pt-10 pb-3.5 sm:gap-3 sm:px-5">
              <button
                type="button"
                onClick={toggle}
                aria-label={playing ? "Pause film" : "Play film"}
                className="grid size-10 shrink-0 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-white"
              >
                {playing ? <Pause className="size-4 fill-current" aria-hidden /> : <Play className="ml-0.5 size-4 fill-current" aria-hidden />}
              </button>
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={!muted}
                aria-label={muted ? "Turn film sound on" : "Mute film"}
                className={cn(
                  "flex h-10 shrink-0 items-center gap-2 rounded-full px-3.5 text-[13px] font-semibold backdrop-blur transition focus-visible:outline-2 focus-visible:outline-white",
                  muted ? "bg-white text-[#05080f] hover:bg-white/90" : "bg-white/15 text-white hover:bg-white/25",
                )}
              >
                {muted ? <VolumeX className="size-4" aria-hidden /> : <Volume2 className="size-4" aria-hidden />}
                <span className="hidden sm:inline">{muted ? "Play with sound" : "Sound on"}</span>
              </button>
              <div
                role="slider"
                tabIndex={0}
                aria-label="Film position"
                aria-valuemin={0}
                aria-valuemax={Math.round(FILM_DURATION)}
                aria-valuenow={Math.round(time)}
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  seek(((e.clientX - r.left) / r.width) * FILM_DURATION);
                  setTouched(true);
                  setUserPaused(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight") seek(Math.min(FILM_DURATION - 0.1, timeRef.current + 3));
                  if (e.key === "ArrowLeft") seek(Math.max(0, timeRef.current - 3));
                }}
                className="relative h-6 min-w-0 flex-1 cursor-pointer"
              >
                <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-white/20" />
                <span className="absolute top-1/2 left-0 h-1 -translate-y-1/2 rounded-full bg-white" style={{ width: `${(time / FILM_DURATION) * 100}%` }} />
                {FILM_BEATS.map((b) => (
                  <span key={b.label} className="absolute top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/70" style={{ left: `${(b.at / FILM_DURATION) * 100}%` }} />
                ))}
              </div>
              <span className="hidden shrink-0 font-mono text-[12px] text-white/75 tabular-nums sm:inline">
                0:{String(Math.floor(time)).padStart(2, "0")} / 0:{Math.round(FILM_DURATION)}
              </span>
            </div>
          </div>
        </div>

        {/* Beats */}
        <ol className="mx-auto mt-6 grid max-w-4xl grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-6" aria-label="What happens in the film">
          {FILM_BEATS.map((b, i) => {
            const on = time >= b.at;
            return (
              <li key={b.label}>
                <button type="button" onClick={() => { seek(b.at); setTouched(true); setUserPaused(false); }} className="group flex w-full flex-col items-center gap-2 text-center">
                  <span className="relative h-1 w-full overflow-hidden rounded-full bg-[#0e1726]/10 dark:bg-white/10">
                    <motion.span
                      className="absolute inset-y-0 left-0 rounded-full bg-[#2f6fed] dark:bg-[#7aa5ff]"
                      initial={false}
                      animate={{ width: on ? "100%" : "0%" }}
                      transition={{ duration: 0.6, ease: EASE }}
                    />
                  </span>
                  <span className={cn("text-[12.5px] font-medium transition-colors", on ? "text-[#0b1221] dark:text-white" : "text-[#0e1726]/45 group-hover:text-[#0e1726]/70 dark:text-white/40 dark:group-hover:text-white/70")}>
                    <span className="mr-1 font-mono text-[10.5px] opacity-60">0{i + 1}</span>
                    {b.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </MotionConfig>
  );
}
