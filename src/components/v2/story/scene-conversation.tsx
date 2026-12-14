"use client";

import { AnimatePresence, motion } from "motion/react";
import { Bot, CalendarCheck, Car, Mail, MessageSquareText, Phone, User, Volume2, Wrench } from "lucide-react";
import { cn } from "@/lib/cn";
import { AiOrb, AppCard, StatusBadge, Wave } from "@/components/v2/app-ui";
import { AGENT, CALL_LINES, CALLER, COLLECTED_AT, type CallLine } from "@/content/v2";
import { EASE, fmt, Pos, prog, StageBackdrop, type SceneProps } from "./kit";

type Props = SceneProps & { muted: boolean; onSound: () => void };

function spokenText(line: CallLine, t: number) {
  const words = line.text.split(" ");
  const n = Math.ceil(words.length * prog(t, line.start, line.end - 0.15));
  return { shown: words.slice(0, n).join(" "), rest: words.slice(n).join(" ") };
}

function Transcript({ t, max }: { t: number; max: number }) {
  const started = CALL_LINES.filter((l) => l.start <= t);
  const visible = started.slice(-max);
  return (
    <AppCard className="v2-app flex h-full flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-app-line px-5 py-3.5">
        <div>
          <p className="font-display text-[15px] font-semibold">Conversation</p>
          <p className="text-[12px] text-app-muted">Caller and BayBookedAI, in order</p>
        </div>
        <span className="rounded-full bg-app-surface2 px-2.5 py-1 text-[11px] font-semibold text-app-muted">{started.length} turns</span>
      </div>
      <ul className="flex flex-1 flex-col justify-end gap-3 overflow-hidden px-5 py-4">
        <AnimatePresence initial={false} mode="popLayout">
          {visible.map((line) => {
            const ai = line.speaker === "ai";
            const current = t < line.end;
            const { shown, rest } = spokenText(line, t);
            return (
              <motion.li
                key={line.start}
                layout="position"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ duration: 0.45, ease: EASE }}
                className="flex gap-2.5"
              >
                <span className={cn("mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-white", ai ? "bg-app-primary" : "bg-app-fg")}>
                  {ai ? <Bot className="size-3.5" aria-hidden /> : <User className="size-3.5" aria-hidden />}
                </span>
                <div className="min-w-0">
                  <p className={cn("text-[11px] font-semibold", ai ? "text-app-primary" : "text-app-muted")}>{ai ? "BayBookedAI" : "Caller"}</p>
                  <p
                    className={cn(
                      "mt-0.5 rounded-2xl px-3 py-2 text-[14px] leading-snug",
                      ai ? "bg-[rgb(57_120_246/0.06)] ring-1 ring-[rgb(57_120_246/0.15)]" : "bg-app-surface2",
                      current && "ring-2 ring-[rgb(57_120_246/0.35)]",
                    )}
                  >
                    {shown}
                    {rest ? <span className="text-app-fg/25"> {rest}</span> : null}
                  </p>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </AppCard>
  );
}

function Field({ icon: Icon, label, value, show }: { icon: typeof User; label: string; value: string; show: boolean }) {
  return (
    <div className="flex items-start gap-3">
      <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg transition-colors duration-500", show ? "bg-app-info-bg text-app-primary" : "bg-app-surface2 text-app-muted/50")}>
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold tracking-[0.08em] text-app-muted uppercase">{label}</p>
        <motion.p
          initial={false}
          animate={{ opacity: show ? 1 : 0.35 }}
          className={cn("truncate text-[14px] font-semibold", show ? "text-app-fg" : "text-app-muted")}
        >
          {show ? value : "Listening…"}
        </motion.p>
      </div>
    </div>
  );
}

function Collected({ t, compact }: { t: number; compact?: boolean }) {
  const held = t >= COLLECTED_AT.slot;
  const confirmed = t >= 40;
  const fields = (
    <>
      <Field icon={Phone} label="Name / phone" value={t >= COLLECTED_AT.name ? `${CALLER.name} · ${CALLER.phone}` : CALLER.phone} show={t >= COLLECTED_AT.phone} />
      <Field icon={Car} label="Vehicle" value={CALLER.vehicle} show={t >= COLLECTED_AT.vehicle} />
      <Field icon={Wrench} label="Concern" value={CALLER.concern} show={t >= COLLECTED_AT.concern} />
      <Field icon={Mail} label="Email" value={CALLER.email} show={t >= COLLECTED_AT.email} />
    </>
  );
  return (
    <AppCard className="v2-app h-full p-5">
      <p className="font-display text-[15px] font-semibold">What we collected</p>
      {!compact ? <p className="mt-0.5 text-[12px] leading-snug text-app-muted">Details gathered during the call. This is a draft — not a confirmed booking by itself.</p> : null}
      <div className={cn("mt-4", compact ? "grid grid-cols-2 gap-x-3 gap-y-3" : "flex flex-col gap-3.5")}>{fields}</div>
      {!compact ? (
        <div className="mt-4">
          <p className="text-[11px] font-semibold tracking-[0.08em] text-app-muted uppercase">Services</p>
          <motion.span
            initial={false}
            animate={{ opacity: t >= COLLECTED_AT.concern + 0.6 ? 1 : 0, scale: t >= COLLECTED_AT.concern + 0.6 ? 1 : 0.9 }}
            className="mt-1.5 inline-flex rounded-full bg-[rgb(57_120_246/0.1)] px-2.5 py-1 text-[12px] font-semibold text-app-primary"
          >
            {CALLER.service}
          </motion.span>
        </div>
      ) : null}
      <div className={cn("flex items-center gap-2 border-t border-app-line", compact ? "mt-3 pt-3" : "mt-5 pt-4")}>
        <CalendarCheck className={cn("size-4", held ? "text-app-ok" : "text-app-muted/50")} aria-hidden />
        <p className="flex-1 truncate text-[13px] font-semibold">{held ? `${confirmed ? "View appointment" : "Held slot"} · ${CALLER.when}` : "Booking result"}</p>
        {held ? <StatusBadge>{confirmed ? "Confirmed" : "On hold"}</StatusBadge> : null}
      </div>
    </AppCard>
  );
}

function CallPanel({ t, muted, onSound, compact }: { t: number; muted: boolean; onSound: () => void; compact?: boolean }) {
  const line = CALL_LINES.find((l) => t >= l.start && t < l.end);
  const aiSpeaking = line?.speaker === "ai";
  const callerSpeaking = line?.speaker === "caller";
  const ended = t >= CALL_LINES[CALL_LINES.length - 1].end + 0.2;
  const state = ended ? "Call ended" : aiSpeaking ? "Speaking" : callerSpeaking ? "Listening" : "Thinking…";

  if (compact) {
    return (
      <div className="flex h-full items-center gap-4 rounded-[1.4rem] border border-white/10 bg-[#0d1524] px-4 text-white">
        <AiOrb speaking={aiSpeaking} size={76} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="font-display text-base font-semibold">{AGENT.name}</p>
            <span className="font-mono text-xs text-white/55">{fmt(t)}</span>
          </div>
          <p className={cn("text-[13px]", aiSpeaking ? "text-[#8fb4ff]" : "text-white/60")}>{state}</p>
          <Wave active={aiSpeaking || callerSpeaking} bars={18} className="mt-1 h-5" barClassName={aiSpeaking ? "bg-[#6b9bff]" : "bg-white/70"} />
        </div>
        {muted ? (
          <button type="button" onClick={onSound} className="grid size-11 place-items-center rounded-full bg-[#3978f6] text-white" aria-label="Hear this call with sound">
            <Volume2 className="size-5" aria-hidden />
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col items-center rounded-[1.6rem] border border-white/10 bg-[linear-gradient(180deg,#0f1d36,#0b1322)] px-6 pt-8 pb-6 text-center text-white">
      <AiOrb speaking={aiSpeaking} size={150} />
      <p className="mt-3 font-display text-xl font-semibold">{AGENT.name}</p>
      <p className="text-[13px] text-white/55">On a call with {CALLER.phone}</p>
      <div className="mt-4 flex items-center gap-2.5">
        <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", aiSpeaking ? "bg-[#3978f6] text-white" : "bg-white/10 text-white/75")}>{state}</span>
        <span className="font-mono text-sm text-white/60">{fmt(t)}</span>
      </div>
      <Wave active={aiSpeaking || callerSpeaking} bars={26} className="mt-5 h-9" barClassName={aiSpeaking ? "bg-[linear-gradient(180deg,#8fb4ff,#3978f6)]" : "bg-white/70"} />
      <div className="mt-auto w-full space-y-2 text-left">
        <p className="flex items-center gap-2 rounded-xl bg-white/[0.05] px-3 py-2 text-[12px] text-white/65">
          <MessageSquareText className="size-3.5 shrink-0 text-[#8fb4ff]" aria-hidden /> Call speech mode · {AGENT.speechMode}
        </p>
        {muted ? (
          <button
            type="button"
            onClick={onSound}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#3978f6] px-3 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#2c68e0]"
          >
            <Volume2 className="size-4" aria-hidden /> Hear this call
          </button>
        ) : (
          <p className="text-center text-[11px] text-white/40">Demo voice · fictional caller</p>
        )}
      </div>
    </div>
  );
}

/** Scene 3 — the live conversation, synchronised to the demo audio. */
export function SceneConversation({ t, layout, muted, onSound }: Props) {
  if (layout === "wide") {
    return (
      <>
        <StageBackdrop />
        <Pos x={24} y={20} w={320} h={600}>
          <CallPanel t={t} muted={muted} onSound={onSound} />
        </Pos>
        <Pos x={364} y={20} w={440} h={600}>
          <Transcript t={t} max={6} />
        </Pos>
        <Pos x={824} y={20} w={332} h={600}>
          <Collected t={t} />
        </Pos>
      </>
    );
  }
  return (
    <>
      <StageBackdrop />
      <Pos x={14} y={12} w={392} h={110}>
        <CallPanel t={t} muted={muted} onSound={onSound} compact />
      </Pos>
      <Pos x={14} y={134} w={392} h={398}>
        <Transcript t={t} max={4} />
      </Pos>
      <Pos x={14} y={544} w={392} h={206}>
        <Collected t={t} compact />
      </Pos>
    </>
  );
}
