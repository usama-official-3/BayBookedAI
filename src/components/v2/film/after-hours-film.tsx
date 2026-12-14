"use client";

import Image from "next/image";
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useInView, useReducedMotion } from "motion/react";
import { Bell, CalendarDays, Check, FileText, Mail, Pause, Phone, PhoneMissed, Play, RotateCcw, Settings2, Volume2, VolumeX } from "lucide-react";
import { AiOrb } from "@/components/v2/app-ui";
import { cn } from "@/lib/cn";
import { AGENT, CALLER, SHOP } from "@/content/v2";
import { FILM_AUDIO, FILM_BEATS, FILM_DURATION, FILM_LINES, FILM_SCENES, type FilmSceneId } from "@/content/film";

const EASE = [0.16, 1, 0.3, 1] as const;
const DESIGN = { wide: { w: 1280, h: 720 }, tall: { w: 405, h: 720 } } as const;
type Layout = keyof typeof DESIGN;
/** The canvas's side margin in the wide cut, in rem (px-20 / left-20 / right-20). */
const MARGIN_REM = 5;

const CALL_START = FILM_SCENES.find((s) => s.id === "connected")!.start;
const FORWARD_START = FILM_SCENES.find((s) => s.id === "forward")!.start;

function sceneAt(time: number) {
  let i = 0;
  for (let k = 0; k < FILM_SCENES.length; k++) if (time >= FILM_SCENES[k].start) i = k;
  return FILM_SCENES[i];
}

/** Scenes that share one set of visuals, so they don't remount between beats. */
function groupOf(id: FilmSceneId) {
  if (id === "ring" || id === "missed") return "phone";
  if (id === "forward" || id === "connected") return "handoff";
  if (id === "collect" || id === "slot" || id === "confirmed") return "call";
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

type Bg = "caller" | "night" | "morning" | "studio";
function bgFor(id: FilmSceneId): Bg {
  if (id === "open" || id === "collect" || id === "email") return "caller";
  if (id === "ring" || id === "missed" || id === "tagline") return "night";
  if (id === "morning") return "morning";
  return "studio";
}

/** A muted, looping stock clip that only plays while it is on screen. */
function Footage({ src, poster, active, playing, eager, className }: { src: string; poster: string; active: boolean; playing: boolean; eager?: boolean; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (active && playing) v.play().catch(() => {});
    else v.pause();
  }, [active, playing]);
  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload={eager ? "auto" : "metadata"}
      aria-hidden
      className={cn("absolute inset-0 size-full object-cover", className)}
    />
  );
}

const Backdrop = memo(function Backdrop({ id, playing }: { id: FilmSceneId; playing: boolean }) {
  const bg = bgFor(id);
  // How far the footage is dimmed so the story on top stays readable.
  const callerDim = id === "open" ? 0.15 : id === "collect" ? 0.55 : 0.62;
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#050b18]">
      {/* Mike, in his car, calling the shop */}
      <motion.div className="absolute inset-0" initial={false} animate={{ opacity: bg === "caller" ? 1 : 0 }} transition={{ duration: 0.9 }}>
        <Footage src="/v2/film-caller.mp4" poster="/v2/film-caller.jpg" active={bg === "caller"} playing={playing} eager className="object-[68%_50%]" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgb(5_11_24/0.92)_0%,rgb(5_11_24/0.55)_45%,rgb(5_11_24/0.1)_75%)] sm:bg-[linear-gradient(90deg,rgb(5_11_24/0.88)_0%,rgb(5_11_24/0.5)_45%,rgb(5_11_24/0.05)_75%)]" />
        <motion.div className="absolute inset-0 bg-[#06101f]" initial={false} animate={{ opacity: callerDim }} transition={{ duration: 0.8 }} />
      </motion.div>
      {/* The shop, closed for the night */}
      <motion.div className="absolute inset-0" initial={false} animate={{ opacity: bg === "night" ? 1 : 0 }} transition={{ duration: 0.9 }}>
        <Image src="/images/shop-night.jpg" alt="" fill sizes="100vw" className={cn("object-cover", id === "tagline" ? "scale-110 blur-[2px]" : "v2-film-push")} />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(5_11_24/0.85)_0%,rgb(5_11_24/0.45)_55%,rgb(5_11_24/0.25)_100%)]" />
      </motion.div>
      {/* Next morning in the shop */}
      <motion.div className="absolute inset-0" initial={false} animate={{ opacity: bg === "morning" ? 1 : 0 }} transition={{ duration: 0.9 }}>
        <Footage src="/v2/film-morning.mp4" poster="/v2/film-morning.jpg" active={bg === "morning"} playing={playing} className="object-[72%_50%]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(5_11_24/0.85)_0%,rgb(5_11_24/0.6)_55%,rgb(5_11_24/0.2)_100%)] sm:bg-[linear-gradient(90deg,rgb(5_11_24/0.9)_0%,rgb(5_11_24/0.55)_45%,rgb(5_11_24/0.1)_80%)]" />
      </motion.div>
      <motion.div
        className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_40%,#123a7a_0%,#0a1b3d_45%,#050b18_100%)]"
        initial={false}
        animate={{ opacity: bg === "studio" ? 1 : 0 }}
        transition={{ duration: 0.9 }}
      />
      <div className="v2-film-vignette absolute inset-0" />
    </div>
  );
});

/* ---------------------------------------------------------------- scenes */

/** Shared look for a small label above a headline. */
function Chip({ children, dot = "#f59e0b", delay = 0 }: { children: ReactNode; dot?: string; delay?: number }) {
  return (
    <motion.span
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: EASE, delay }}
      className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 text-[14px] text-white/85 backdrop-blur"
    >
      <span className="size-2 rounded-full" style={{ background: dot }} /> {children}
    </motion.span>
  );
}

function OpenScene({ t, layout }: { t: number; layout: Layout }) {
  const wide = layout === "wide";
  return (
    <div className={cn("absolute inset-0 flex flex-col", wide ? "justify-center px-20" : "justify-end px-7 pb-[118px]")}>
      <Chip>6:42 PM · {CALLER.vehicle}</Chip>
      <h3 className={cn("mt-5 max-w-[40rem] font-display font-semibold tracking-[-0.035em] text-white", wide ? "text-[4.2rem] leading-[1.03]" : "text-[2.3rem] leading-[1.06]")}>
        <Kinetic text="Mike's check engine light just came on." delay={0.2} />
      </h3>
      <Reveal when={t >= 1.3} className="mt-7">
        <div className="inline-flex items-center gap-3 rounded-2xl border border-white/15 bg-[#0b1324]/80 px-4 py-3 text-white backdrop-blur">
          <span className="relative grid size-10 place-items-center rounded-full bg-[#34c759]">
            <span className="v2-pulse absolute inset-0 rounded-full bg-[#34c759]/50" />
            <Phone className="relative size-[18px]" aria-hidden />
          </span>
          <span>
            <span className="block text-[13px] text-white/60">Calling…</span>
            <span className={cn("block font-semibold", wide ? "text-[1.2rem]" : "text-[1.05rem]")}>{SHOP.name}</span>
          </span>
        </div>
      </Reveal>
    </div>
  );
}

function PhoneScene({ id, t, layout }: { id: FilmSceneId; t: number; layout: Layout }) {
  const wide = layout === "wide";
  const missed = id === "missed";
  const copy = missed ? ["No answer.", "Everyone's gone home."] : [wide ? `${SHOP.name} is closed.` : "The shop is closed.", "The phone keeps ringing…"];
  return (
    <div className="absolute inset-0">
      <div className={cn("absolute", wide ? "top-1/2 left-20 w-[40rem] -translate-y-1/2" : "inset-x-7 top-12 text-center")}>
        <Chip dot={missed ? "#ff6b5e" : "#f59e0b"}>{missed ? "Missed call · 6:42 PM" : "After hours · 6:42 PM"}</Chip>
        <AnimatePresence mode="wait">
          <motion.h3
            key={id}
            initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -12, filter: "blur(6px)" }}
            transition={{ duration: 0.6, ease: EASE }}
            className={cn("mt-5 font-display font-semibold tracking-[-0.03em] text-white", wide ? "text-[3.3rem] leading-[1.05]" : "text-[1.9rem] leading-[1.1]")}
          >
            {copy[0]}
            <br />
            <span className="text-white/60">{copy[1]}</span>
          </motion.h3>
        </AnimatePresence>
      </div>

      {/* The shop's phone */}
      <motion.div
        initial={{ y: 80, opacity: 0, rotate: 4 }}
        animate={{ y: 0, opacity: 1, rotate: 0 }}
        transition={{ duration: 0.9, ease: EASE }}
        className={cn("absolute", wide ? "top-[44px] right-20 h-[580px] w-[290px]" : "top-[236px] left-1/2 -ml-[120px] h-[450px] w-[240px]")}
      >
        <div className="relative size-full rounded-[3rem] border border-white/15 bg-[#0b1324] p-[10px] shadow-[0_50px_120px_-30px_rgb(0_0_0/0.9),inset_0_0_0_1px_rgb(255_255_255/0.06)]">
          <div className="relative flex size-full flex-col items-center overflow-hidden rounded-[2.4rem] bg-[linear-gradient(180deg,#1e4a8a_0%,#0f2a55_45%,#0a1838_100%)] pt-6 text-white">
            <div className="flex w-full items-center justify-between px-6 text-[12px] font-semibold">
              <span>6:42</span>
              <span className="h-6 w-24 rounded-full bg-black" />
              <span className="opacity-80">•••</span>
            </div>
            <p className="mt-6 text-[12px] font-semibold tracking-[0.14em] text-white/50 uppercase">Shop line</p>
            <div className="relative mt-6 grid size-28 place-items-center">
              {!missed ? (
                <>
                  <span className="v2-pulse absolute inset-0 rounded-full bg-white/20" />
                  <span className="v2-pulse absolute inset-0 rounded-full bg-white/10 [animation-delay:0.7s]" />
                </>
              ) : null}
              <span className={cn("relative grid size-28 place-items-center rounded-full bg-[linear-gradient(160deg,#8aa4c8,#4b6588)] font-display text-[2.6rem] font-medium transition-opacity duration-500", missed && "opacity-60")}>
                MR
              </span>
            </div>
            <p className="mt-6 font-display text-[1.6rem] font-semibold">{CALLER.name}</p>
            <AnimatePresence mode="wait">
              <motion.p
                key={id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className={cn("mt-1 px-6 text-center text-[1.05rem]", missed ? "text-[#ff8a80]" : "text-white/70")}
              >
                {missed ? "Missed call" : "Incoming call…"}
              </motion.p>
            </AnimatePresence>
            <div className="mt-auto mb-12 flex h-16 w-full items-center justify-center gap-16">
              <AnimatePresence mode="popLayout" initial={false}>
                {!missed ? (
                  <motion.div key="btns" className="flex gap-16" exit={{ opacity: 0, scale: 0.8 }}>
                    <span className="grid size-16 place-items-center rounded-full bg-[#ff3b30]">
                      <Phone className="size-7 rotate-[135deg]" aria-hidden />
                    </span>
                    <span className={cn("grid size-16 place-items-center rounded-full bg-[#34c759]", t > 0.6 && "v2-shake")}>
                      <Phone className="size-7" aria-hidden />
                    </span>
                  </motion.div>
                ) : (
                  <motion.span key="missed" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="grid size-16 place-items-center rounded-full bg-[#ff3b30]/20 text-[#ff8a80]">
                    <PhoneMissed className="size-7" aria-hidden />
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

/** "No answer. BayBookedAI picks up." — the missed call forwards to the AI receptionist. */
function HandoffScene({ time, layout }: { time: number; layout: Layout }) {
  const wide = layout === "wide";
  const t = time - FORWARD_START;
  const connected = time >= CALL_START;
  const draw = Math.min(1, Math.max(0, (t - 0.6) / 1.1));
  const line = lineAt(time);
  const speaking = connected && !!line && line.speaker === "ai" && time < line.end;
  const path = wide ? "M560 392 C 640 392, 660 392, 740 392" : "M202 262 L 202 318";
  return (
    <div className={wide ? "absolute inset-y-0 left-1/2 w-[1280px] -translate-x-1/2" : "absolute inset-0"}>
      <div className={cn("absolute inset-x-0 text-center", wide ? "top-[56px]" : "top-10 px-6")}>
        <h3 className={cn("font-display font-semibold tracking-[-0.035em] text-white", wide ? "text-[3.6rem] leading-[1.04]" : "text-[2rem] leading-[1.08]")}>
          <Kinetic text="No answer." stagger={0.08} />
          <br />
          <span className="bg-[linear-gradient(100deg,#93c5fd,#60a5fa_45%,#a78bfa)] bg-clip-text text-transparent">
            <Kinetic text="BayBookedAI picks up." delay={0.35} stagger={0.08} />
          </span>
        </h3>
      </div>

      {/* Your shop number → forward when no answer */}
      <motion.div
        className={cn("absolute", wide ? "top-[300px] left-[160px] w-[400px]" : "top-[150px] inset-x-6")}
        initial={{ opacity: 0, x: wide ? -24 : 0, y: wide ? 0 : 12 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.7, ease: EASE, delay: 0.2 }}
      >
        <div className="rounded-[1.4rem] border border-white/12 bg-[#0d1524]/90 p-4 text-white backdrop-blur">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-[#3a1418] text-[#ff8a80]">
              <PhoneMissed className="size-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold tracking-[0.16em] text-white/45 uppercase">Your shop number</p>
              <p className="font-mono text-[15px]">{SHOP.phone}</p>
            </div>
            <span className="rounded-full bg-[#3a1418] px-2 py-0.5 text-xs font-semibold text-[#ff8a80]">Missed</span>
          </div>
          {wide ? (
            <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-white/[0.05] px-3 py-2.5">
              <Settings2 className="mt-0.5 size-4 shrink-0 text-[#8fb4ff]" aria-hidden />
              <p className="text-[13px] leading-snug text-white/70">
                <span className="text-white/45">When should AI answer?</span>
                <br />
                <span className="font-semibold text-white">When we miss the call</span> — staff first, AI if no answer or busy
              </p>
            </div>
          ) : null}
        </div>
      </motion.div>

      <svg className="pointer-events-none absolute top-0 left-0" width={wide ? 1280 : 405} height={720} aria-hidden>
        <path d={path} fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="2" />
        <motion.path d={path} fill="none" stroke="#6b9bff" strokeWidth="2.5" strokeLinecap="round" initial={false} animate={{ pathLength: draw }} transition={{ duration: 0.15 }} />
        {draw >= 1 ? <path d={path} fill="none" strokeWidth="2.5" stroke="#bcd3ff" className="v2-dash" /> : null}
      </svg>

      {/* Sarah, the AI receptionist */}
      <motion.div
        className={cn("absolute", wide ? "top-[250px] left-[740px] w-[380px]" : "top-[318px] inset-x-10")}
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: t > 1.2 ? 1 : 0, scale: t > 1.2 ? 1 : 0.94 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <div className="flex flex-col items-center rounded-[1.6rem] border border-[#3978f6]/35 bg-[linear-gradient(180deg,#0f1d36,#0b1322)] px-6 pt-5 pb-5 text-center text-white shadow-[0_0_90px_-20px_rgb(57_120_246/0.7)]">
          <AiOrb speaking={connected} size={wide ? 112 : 76} />
          <p className="mt-1 font-display text-xl font-semibold">{AGENT.name}</p>
          <p className="text-[13px] text-white/55">AI receptionist · {SHOP.name}</p>
          <span className={cn("mt-3 rounded-full px-2.5 py-0.5 text-xs font-semibold", connected ? "bg-[#0f3b2a] text-[#6ee7b7]" : "bg-[#132a52] text-[#93c5fd]")}>
            {connected ? `Connected · 00:${String(Math.max(0, Math.floor(time - CALL_START))).padStart(2, "0")}` : "Answering…"}
          </span>
          {wide ? <BigWave active={speaking} bars={30} height={30} className="mt-4" /> : null}
        </div>
      </motion.div>
      <Caption time={time} layout={layout} />
    </div>
  );
}

function CallHeader({ time, layout }: { time: number; layout: Layout }) {
  const line = lineAt(time);
  const speaking = line && time < line.end;
  const secs = Math.max(0, Math.floor(time - CALL_START));
  const wide = layout === "wide";
  return (
    <div className={cn("absolute inset-x-0 top-0 flex items-center justify-between", wide ? "px-20 pt-9" : "px-6 pt-7")}>
      <span className="flex items-center gap-2.5">
        <Image src="/images/shield-logo.png" alt="" width={wide ? 30 : 24} height={wide ? 30 : 24} />
        <span className={cn("font-display font-semibold text-white", wide ? "text-[18px]" : "text-[15px]")}>
          BayBooked<span className="text-[#60a5fa]">AI</span>
        </span>
        {wide ? <span className="text-[15px] text-white/55">/ Demo call</span> : null}
      </span>
      <span className="flex items-center gap-4">
        {wide ? (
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

function Field({ label, value, show, compact }: { label: string; value: string; show: boolean; compact?: boolean }) {
  return (
    <Reveal when={show} className={cn("border-b border-white/12", compact ? "pb-2" : "pb-3")}>
      <p className={cn("text-[#7dd3fc]", compact ? "text-[11.5px]" : "text-[13px]")}>{label}</p>
      <p className={cn("mt-0.5 font-medium text-white", compact ? "text-[1.02rem]" : "text-[1.3rem]")}>{value}</p>
    </Reveal>
  );
}

function CallScene({ id, time, layout }: { id: FilmSceneId; time: number; layout: Layout }) {
  const wide = layout === "wide";
  const line = lineAt(time);
  const callerTalking = !!line && line.speaker === "caller" && time < line.end;
  const slotPicked = time >= 23.4;
  return (
    <div className="absolute inset-0">
      <CallHeader time={time} layout={layout} />
      <AnimatePresence mode="wait">
        {id === "collect" ? (
          <motion.div key="collect" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            {/* What the AI has captured so far */}
            <div className={cn("absolute rounded-[1.6rem] border border-white/12 bg-[#06101f]/75 backdrop-blur-md", wide ? "top-[130px] left-20 w-[460px] p-7" : "top-[82px] inset-x-6 p-5")}>
              <p className={cn("flex items-center gap-2 font-semibold text-white/70", wide ? "mb-5 text-[14px]" : "mb-3 text-[12px]")}>
                <span className="size-1.5 rounded-full bg-[#7dd3fc]" /> {AGENT.name} is taking notes
              </p>
              <div className={wide ? "space-y-4" : "space-y-2"}>
                <Field compact={!wide} label="Customer" value={CALLER.name} show={time >= 15.5} />
                <Field compact={!wide} label="Concern" value="Check engine light on" show={time >= 17.6} />
                <Field compact={!wide} label="Service" value={CALLER.service} show={time >= 18.2} />
                <Field compact={!wide} label="Vehicle" value={CALLER.vehicle} show={time >= 20.4} />
              </div>
            </div>
            {/* Mike, on the line */}
            <div className={cn("absolute flex items-center gap-3 rounded-full border border-white/15 bg-[#06101f]/70 py-2 pr-5 pl-2 backdrop-blur", wide ? "right-20 bottom-[190px]" : "top-[420px] left-1/2 -translate-x-1/2")}>
              <span className="grid size-10 place-items-center rounded-full bg-[linear-gradient(160deg,#8aa4c8,#4b6588)] text-[14px] font-semibold text-white">MR</span>
              <span>
                <span className="block text-[14px] font-semibold whitespace-nowrap text-white">{CALLER.name}</span>
                <span className="block text-[12px] text-[#7dd3fc]">{callerTalking ? "Speaking" : "On the line"}</span>
              </span>
              <BigWave active={callerTalking} bars={16} height={22} tone="#e2e8f0" />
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
    <div className={cn("absolute", wide ? "top-1/2 left-20 w-[640px] -translate-y-1/2" : "top-[90px] inset-x-5")}>
      <Chip dot="#34d399">6:44 PM · Confirmation sent to Mike</Chip>
      <motion.div
        className="mt-5"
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
          <p className={cn("mt-4 border-b border-[#e3e8f1] pb-4 font-display font-semibold tracking-[-0.01em]", wide ? "text-[1.6rem]" : "text-[1.2rem]")}>[{SHOP.name}] Appointment confirmed</p>
          <p className={cn("mt-4 leading-relaxed text-[#334155]", wide ? "text-[1.1rem]" : "text-[0.98rem]")}>
            Hi Mike,
            <br />
            We&apos;ll see you Tuesday, Dec 15 at 9:30 AM for a check engine diagnostic on your {CALLER.vehicle}.
          </p>
          <p className="mt-4 text-[13px] text-[#5c6b80]">Demo email · nothing is actually sent</p>
        </div>
      </motion.div>
    </div>
  );
}

/** Next morning: the team walks in to the booking, with the call on record. */
function MorningScene({ t, layout }: { t: number; layout: Layout }) {
  const wide = layout === "wide";
  return (
    <div className="absolute inset-0">
      {/* Overnight alert to the owner */}
      <motion.div
        className={cn("absolute", wide ? "top-[48px] right-[80px] w-[430px]" : "top-[34px] inset-x-5")}
        initial={{ opacity: 0, y: -50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 180, damping: 20, delay: 0.3 }}
      >
        <div className="flex items-start gap-3 rounded-[1.2rem] bg-white/95 p-4 text-[#0f172a] shadow-[0_30px_80px_-30px_rgb(0_0_0/0.85)] backdrop-blur">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#2f6fed] text-white">
            <Bell className="size-[18px]" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="flex justify-between gap-3 text-[12px] text-[#5c6b80]">
              <span>BayBookedAI</span>
              <span>Last night, 6:44 PM</span>
            </p>
            <p className="font-semibold">New appointment booked</p>
            <p className="text-[14px] text-[#334155]">{CALLER.name} · Tue 9:30 AM</p>
          </div>
        </div>
      </motion.div>

      <div className={cn("absolute", wide ? "top-[190px] left-20 w-[560px]" : "top-[160px] inset-x-6")}>
        <Chip dot="#fbbf24" delay={0.1}>Next morning · 7:55 AM</Chip>
        <h3 className={cn("mt-4 font-display font-semibold tracking-[-0.035em] text-white", wide ? "text-[3.1rem] leading-[1.05]" : "text-[1.85rem] leading-[1.08]")}>
          <Kinetic text="The team walks in to a booked bay." delay={0.25} stagger={0.06} />
        </h3>
        <Reveal when={t >= 1.4} className={wide ? "mt-7" : "mt-5"}>
          <div className="rounded-[1.4rem] border border-white/12 bg-[#06101f]/80 p-5 text-white backdrop-blur-md">
            <p className="flex items-center gap-2 text-[13px] font-semibold text-white/60">
              <CalendarDays className="size-4 text-[#7dd3fc]" aria-hidden /> Today · Tue, Dec 15
            </p>
            <div className="mt-3 rounded-xl bg-[#2f6fed] px-4 py-3">
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-display text-[1.35rem] font-semibold">9:30 AM</span>
                <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-semibold">Booked by AI</span>
              </div>
              <p className="mt-0.5 text-[14px] text-white/90">
                {CALLER.name} · {CALLER.vehicle}
              </p>
            </div>
            <Reveal when={t >= 2.4} y={8} className="mt-3">
              <p className="flex items-center gap-2 text-[14px] text-white/75">
                <FileText className="size-4 shrink-0 text-[#7dd3fc]" aria-hidden />
                Call summary and recording ready for the follow-up.
              </p>
            </Reveal>
          </div>
        </Reveal>
      </div>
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
      <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.7, ease: EASE }} className={cn("mt-5 px-6 text-center text-white/70", wide ? "text-[1.3rem]" : "text-[1.05rem]")}>
        The AI receptionist for auto repair shops.
      </motion.p>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.7, ease: EASE }} className={cn("mt-8 flex gap-3", !wide && "flex-col items-stretch px-10")}>
        <button type="button" onClick={onReplay} className="flex h-12 items-center gap-2 rounded-full border border-white/20 px-5 text-[15px] font-semibold text-white hover:bg-white/10">
          <RotateCcw className="size-4" aria-hidden /> Replay
        </button>
        <a href="#explore" className="flex h-12 items-center rounded-full border border-white/20 px-5 text-[15px] font-semibold text-white hover:bg-white/10">
          Explore the product
        </a>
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
  const ruler = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number; edge: number; rem: number; layout: Layout } | null>(null);

  const playing = inView && !userPaused && !ended && (!reduced || touched);
  const scene = sceneAt(time);
  const local = time - scene.start;

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      // Landscape screens get the 16:9 film; phones in portrait get the 9:16 cut.
      const layout: Layout = w >= 640 && w / Math.max(1, h) >= 0.85 ? "wide" : "tall";
      // The ruler copies the navbar's container, so the film can share its edges.
      const edge = ruler.current ? ruler.current.getBoundingClientRect().left - el.getBoundingClientRect().left : 32;
      const rem = parseFloat(getComputedStyle(el).fontSize) || 16;
      setSize({ w, h, edge, rem, layout });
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

  const layout = size?.layout ?? "wide";
  const group = groupOf(scene.id);
  // Fit the story canvas inside the screen (above the controls). In the wide cut the
  // canvas stretches so its 80px side margins land exactly on the navbar's content edges.
  const CONTROLS = 76;
  const availH = size ? Math.max(200, size.h - CONTROLS) : 0;
  let design: { w: number; h: number } = DESIGN[layout];
  let scale = 1;
  let left = 0;
  if (size && layout === "wide") {
    const edge = size.edge;
    const MARGIN = MARGIN_REM * size.rem;
    const inner = size.w - edge * 2;
    scale = Math.min(availH / DESIGN.wide.h, inner / (DESIGN.wide.w - MARGIN * 2));
    design = { w: inner / scale + MARGIN * 2, h: DESIGN.wide.h };
    left = edge - MARGIN * scale;
  } else if (size) {
    scale = Math.min(size.w / design.w, availH / design.h);
    left = (size.w - design.w * scale) / 2;
  }
  const top = size ? (availH - design.h * scale) / 2 + 4 : 0;

  return (
    <MotionConfig reducedMotion="user">
      <div ref={root} className="relative size-full">
        <audio ref={audio} src={FILM_AUDIO} preload="none" />
        <div ref={box} className="group/film absolute inset-0 overflow-hidden bg-[#050b18]">
          {/* Invisible copy of the navbar container, used to line the film up with it */}
          <div className="pointer-events-none invisible absolute inset-x-0 top-0 mx-auto max-w-7xl px-5 sm:px-8" aria-hidden>
            <div ref={ruler} className="h-0 w-full" />
          </div>
          {/* Full-bleed backdrop */}
          <Backdrop id={scene.id} playing={playing} />

          {size ? (
            <div className="absolute origin-top-left" style={{ left, top, width: design.w, height: design.h, transform: `scale(${scale})` }}>
              <AnimatePresence mode="sync">
                <motion.div
                  key={group}
                  className="absolute inset-0"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6 }}
                >
                  {group === "open" ? <OpenScene t={local} layout={layout} /> : null}
                  {group === "phone" ? <PhoneScene id={scene.id} t={local} layout={layout} /> : null}
                  {group === "handoff" ? <HandoffScene time={time} layout={layout} /> : null}
                  {group === "call" ? <CallScene id={scene.id} time={time} layout={layout} /> : null}
                  {group === "email" ? <EmailScene t={local} layout={layout} /> : null}
                  {group === "morning" ? <MorningScene t={local} layout={layout} /> : null}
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

          {/* Controls */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent pt-12 pb-4">
            <div className="mx-auto flex max-w-7xl items-center gap-2.5 px-5 sm:gap-3 sm:px-8">
              <button
                type="button"
                onClick={toggle}
                aria-label={playing ? "Pause film" : "Play film"}
                className="grid size-11 shrink-0 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-white"
              >
                {playing ? <Pause className="size-4 fill-current" aria-hidden /> : <Play className="ml-0.5 size-4 fill-current" aria-hidden />}
              </button>
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={!muted}
                aria-label={muted ? "Turn film sound on" : "Mute film"}
                className={cn(
                  "flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[13px] font-semibold backdrop-blur transition focus-visible:outline-2 focus-visible:outline-white",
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
                className="group/bar relative h-8 min-w-0 flex-1 cursor-pointer"
              >
                <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-white/20 transition-[height] group-hover/bar:h-1.5" />
                <span className="absolute top-1/2 left-0 h-1 -translate-y-1/2 rounded-full bg-white transition-[height] group-hover/bar:h-1.5" style={{ width: `${(time / FILM_DURATION) * 100}%` }} />
                {FILM_BEATS.map((b) => (
                  <span
                    key={b.label}
                    title={b.label}
                    className={cn("absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-black/40", time >= b.at ? "bg-white" : "bg-white/50")}
                    style={{ left: `${(b.at / FILM_DURATION) * 100}%` }}
                  />
                ))}
              </div>
              <span className="hidden shrink-0 font-mono text-[12px] text-white/75 tabular-nums sm:inline">
                0:{String(Math.floor(time)).padStart(2, "0")} / 0:{Math.round(FILM_DURATION)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
