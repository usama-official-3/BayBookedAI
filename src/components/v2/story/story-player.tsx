"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/cn";
import { CALL_AUDIO, CHAPTERS } from "@/content/v2";
import { EASE, fmt, type Layout } from "./kit";
import { SceneCall } from "./scene-call";
import { SceneTransfer } from "./scene-transfer";
import { SceneConversation } from "./scene-conversation";
import { SceneBooking } from "./scene-booking";
import { SceneNotify } from "./scene-notify";
import { SceneDashboard } from "./scene-dashboard";

const DESIGN = { wide: { w: 1180, h: 640 }, tall: { w: 420, h: 760 } } as const;
const STARTS = CHAPTERS.reduce<number[]>((acc, c, i) => [...acc, i === 0 ? 0 : acc[i - 1] + CHAPTERS[i - 1].duration], []);
const TOTAL = STARTS[STARTS.length - 1] + CHAPTERS[CHAPTERS.length - 1].duration;
const CONV = CHAPTERS.findIndex((c) => c.id === "conversation");

function chapterAt(time: number) {
  let i = 0;
  for (let k = 0; k < STARTS.length; k++) if (time >= STARTS[k]) i = k;
  return i;
}

/** Soft US ringback (440+480 Hz, 2s on / 4s off) for the first chapter, only when sound is on. */
function useRingback() {
  const ctx = useRef<AudioContext | null>(null);
  const node = useRef<{ stop: () => void } | null>(null);

  const stop = useCallback(() => {
    node.current?.stop();
    node.current = null;
  }, []);

  const start = useCallback(
    (offset: number) => {
      stop();
      if (typeof window === "undefined") return;
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      ctx.current ??= new AC();
      const ac = ctx.current;
      void ac.resume();
      const gain = ac.createGain();
      gain.gain.value = 0;
      gain.connect(ac.destination);
      const oscs = [440, 480].map((f) => {
        const o = ac.createOscillator();
        o.frequency.value = f;
        o.connect(gain);
        o.start();
        return o;
      });
      // One short ring per visual ring in Scene 1 (0.9s + n·1.25s), all ending before "Missed call".
      const now = ac.currentTime;
      const rings = [0.9, 2.15, 3.4, 4.65].map((s) => s - offset).filter((s) => s > -0.75);
      for (const s of rings) {
        const a = now + Math.max(0, s);
        const b = now + s + 0.75;
        if (b <= now) continue;
        gain.gain.setValueAtTime(0, a);
        gain.gain.linearRampToValueAtTime(0.06, a + 0.03);
        gain.gain.setValueAtTime(0.06, b - 0.03);
        gain.gain.linearRampToValueAtTime(0, b);
      }
      node.current = {
        stop: () => {
          gain.gain.cancelScheduledValues(0);
          gain.gain.value = 0;
          oscs.forEach((o) => {
            try {
              o.stop();
            } catch {}
            o.disconnect();
          });
          gain.disconnect();
        },
      };
    },
    [stop],
  );

  useEffect(() => () => stop(), [stop]);
  return { start, stop };
}

export function StoryPlayer() {
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const stageBox = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const inView = useInView(root, { amount: 0.35 });

  const [time, setTime] = useState(0);
  const timeRef = useRef(0);
  const [userPaused, setUserPaused] = useState(false);
  // Reduced motion: nothing moves until the visitor presses play.
  const [touched, setTouched] = useState(false);
  const [muted, setMuted] = useState(true);
  const [box, setBox] = useState<{ w: number; layout: Layout } | null>(null);
  const ring = useRingback();

  const playing = inView && !userPaused && (!reduced || touched);
  // Reduced motion and untouched: show the finished dashboard as a still.
  const shown = reduced && !touched ? TOTAL - 0.01 : time;
  const idx = chapterAt(shown);
  const local = shown - STARTS[idx];
  const chapter = CHAPTERS[idx];

  // Fit-to-box stage
  useLayoutEffect(() => {
    const el = stageBox.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const layout: Layout = w >= 880 ? "wide" : "tall";
      setBox({ w: layout === "wide" ? w : Math.min(w, 470), layout });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Clock
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    let lastPaint = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      let next = timeRef.current + dt;
      // While the audible call is playing, follow the audio clock.
      const a = audio.current;
      const ci = chapterAt(next);
      if (!muted && a && ci === CONV && !a.paused && a.currentTime > 0) next = STARTS[CONV] + a.currentTime;
      if (next >= TOTAL) {
        timeRef.current = TOTAL - 0.01;
        setTime(TOTAL - 0.01);
        setUserPaused(true);
        return;
      }
      timeRef.current = next;
      if (now - lastPaint > 60) {
        lastPaint = now;
        setTime(next);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, muted]);

  // Keep audio in step with the story clock.
  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const inConv = idx === CONV;
    const want = playing && !muted && inConv;
    if (want) {
      const target = local;
      if (a.paused || Math.abs(a.currentTime - target) > 0.6) {
        if (target < (a.duration || 99)) a.currentTime = target;
      }
      if (a.paused) a.play().catch(() => setMuted(true));
    } else if (!a.paused) a.pause();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, muted, idx]);

  // Ringback in chapter 1
  useEffect(() => {
    if (playing && !muted && idx === 0) ring.start(timeRef.current - STARTS[0]);
    else ring.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, muted, idx]);

  const seek = useCallback((to: number) => {
    const a = audio.current;
    timeRef.current = to;
    setTime(to);
    if (a) {
      const off = to - STARTS[CONV];
      if (off >= 0 && off < CHAPTERS[CONV].duration) a.currentTime = Math.max(0, off);
    }
  }, []);

  const toggle = () => {
    setTouched(true);
    if (playing) setUserPaused(true);
    else {
      if (timeRef.current >= TOTAL - 0.05) seek(0);
      setUserPaused(false);
    }
  };

  const goTo = (i: number) => {
    seek(STARTS[i] + 0.001);
    setTouched(true);
    setUserPaused(false);
  };

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    if (!next) {
      // Unmuting is a user gesture, so audio may start: keep the current position and play.
      setTouched(true);
      setUserPaused(false);
    }
  };

  // Sound from inside the conversation scene ("Hear this call") — jump to the start of the call.
  const hearCall = () => {
    seek(STARTS[CONV] + 0.001);
    setMuted(false);
    setTouched(true);
    setUserPaused(false);
  };

  const replay = () => {
    seek(0);
    setTouched(true);
    setUserPaused(false);
  };

  const scale = box ? box.w / DESIGN[box.layout].w : 1;
  const design = box ? DESIGN[box.layout] : DESIGN.wide;

  const scene = (() => {
    const p = { t: local, layout: box?.layout ?? "wide" };
    switch (chapter.id) {
      case "call":
        return <SceneCall {...p} />;
      case "transfer":
        return <SceneTransfer {...p} />;
      case "conversation":
        return <SceneConversation {...p} muted={muted} onSound={hearCall} />;
      case "booking":
        return <SceneBooking {...p} />;
      case "notify":
        return <SceneNotify {...p} />;
      default:
        return <SceneDashboard {...p} />;
    }
  })();

  return (
    <div ref={root} className="relative">
      <audio ref={audio} src={CALL_AUDIO} preload="none" />

      {/* Caption */}
      <div className="mx-auto mb-6 flex min-h-[6.5rem] max-w-3xl flex-col items-center text-center sm:mb-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={chapter.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <p className="font-mono text-[12px] tracking-[0.22em] text-[#2f6fed] dark:text-[#7aa5ff]">
              CHAPTER {chapter.n} / 0{CHAPTERS.length} <span className="text-[#0e1726]/35 dark:text-white/35">· DEMO DATA</span>
            </p>
            <h3 className="mt-2 font-display text-[1.45rem] font-semibold tracking-[-0.02em] text-[#0b1221] sm:text-[1.9rem] dark:text-white">{chapter.title}</h3>
            <p className="mx-auto mt-2 max-w-xl text-[14.5px] leading-relaxed text-[#0e1726]/60 sm:text-[15.5px] dark:text-white/60">{chapter.body}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Stage */}
      <div ref={stageBox} className="w-full">
        <div
          className="relative mx-auto overflow-hidden rounded-[1.6rem] border border-[#0e1726]/[0.08] bg-[linear-gradient(180deg,#eef3fb,#e5ebf5)] shadow-[0_40px_100px_-40px_rgb(15_23_42/0.35)] dark:border-white/[0.08] dark:bg-none dark:bg-[#070c17] dark:shadow-[0_50px_120px_-40px_rgb(0_0_0/0.9)]"
          style={{ width: box?.w ?? "100%", height: box ? design.h * scale : undefined, aspectRatio: box ? undefined : `${design.w} / ${design.h}` }}
        >
          {box ? (
            <div className="absolute top-0 left-0 origin-top-left" style={{ width: design.w, height: design.h, transform: `scale(${scale})` }}>
              {scene}
            </div>
          ) : null}
          <div className="v2-grain" />
        </div>

        {/* Controls */}
        <div className="mx-auto mt-4 flex items-center gap-3" style={{ width: box?.w ?? "100%" }}>
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause story" : "Play story"}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-[#0b1221] text-white transition hover:scale-105 dark:bg-white dark:text-[#05080f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7aa5ff]"
          >
            {playing ? <Pause className="size-4.5 fill-current" aria-hidden /> : <Play className="ml-0.5 size-4.5 fill-current" aria-hidden />}
          </button>
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={!muted}
            aria-label={muted ? "Turn sound on" : "Mute sound"}
            className={cn(
              "flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7aa5ff]",
              muted ? "border-[#0e1726]/15 text-[#0e1726]/80 hover:bg-[#0e1726]/5 dark:border-white/15 dark:text-white/80 dark:hover:bg-white/5" : "border-[#3978f6] bg-[#3978f6]/15 text-[#1d4fb5] dark:text-white",
            )}
          >
            {muted ? <VolumeX className="size-4" aria-hidden /> : <Volume2 className="size-4" aria-hidden />}
            <span className="hidden sm:inline">{muted ? "Sound off" : "Sound on"}</span>
          </button>

          {/* Progress rail */}
          <div className="flex min-w-0 flex-1 items-center gap-1" role="group" aria-label="Chapters">
            {CHAPTERS.map((c, i) => {
              const p = i < idx ? 1 : i > idx ? 0 : Math.min(1, local / c.duration);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Chapter ${c.n}: ${c.title}`}
                  aria-current={i === idx ? "step" : undefined}
                  className="group relative h-6 min-w-0 flex-1"
                  style={{ flexGrow: c.duration }}
                >
                  <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-[#0e1726]/10 transition group-hover:h-1.5 dark:bg-white/12">
                    <span className="absolute inset-y-0 left-0 rounded-full bg-[#3978f6] dark:bg-[#7aa5ff]" style={{ width: `${p * 100}%` }} />
                  </span>
                </button>
              );
            })}
          </div>

          <span className="hidden shrink-0 font-mono text-[12px] text-[#0e1726]/50 tabular-nums sm:inline dark:text-white/50">
            {fmt(shown)} / {fmt(TOTAL)}
          </span>
          <button
            type="button"
            onClick={replay}
            aria-label="Replay from the start"
            className="grid size-11 shrink-0 place-items-center rounded-full border border-[#0e1726]/15 text-[#0e1726]/80 transition hover:bg-[#0e1726]/5 dark:border-white/15 dark:text-white/80 dark:hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7aa5ff]"
          >
            <RotateCcw className="size-4" aria-hidden />
          </button>
        </div>

        {/* Chapter list */}
        <ol className="mx-auto mt-6 grid gap-2 sm:grid-cols-3 lg:grid-cols-6" style={{ maxWidth: box?.w }}>
          {CHAPTERS.map((c, i) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => goTo(i)}
                className={cn(
                  "w-full rounded-xl border px-3 py-2.5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7aa5ff]",
                  i === idx ? "border-[#3978f6]/60 bg-[#3978f6]/10" : "border-[#0e1726]/[0.08] bg-white/50 hover:border-[#0e1726]/15 dark:border-white/[0.07] dark:bg-transparent dark:hover:border-white/15 dark:hover:bg-white/[0.03]",
                )}
              >
                <span className={cn("block font-mono text-[11px]", i === idx ? "text-[#2f6fed] dark:text-[#7aa5ff]" : "text-[#0e1726]/40 dark:text-white/40")}>{c.n}</span>
                <span className={cn("mt-0.5 block text-[13px] leading-snug font-semibold", i === idx ? "text-[#0b1221] dark:text-white" : "text-[#0e1726]/65 dark:text-white/65")}>{c.title}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-center text-[12px] text-[#0e1726]/45 dark:text-white/40">
          Sound is off until you turn it on. The call audio is a synthetic demo voice; all names, numbers and emails are fictional.
        </p>
      </div>
    </div>
  );
}
