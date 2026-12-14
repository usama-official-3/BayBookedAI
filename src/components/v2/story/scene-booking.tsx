"use client";

import { AnimatePresence, motion } from "motion/react";
import { CalendarDays, Check, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import { AppCard, Eyebrow, StatusBadge } from "@/components/v2/app-ui";
import { AGENT, CALLER, SHOP } from "@/content/v2";
import { EASE, Pos, StageBackdrop, type SceneProps } from "./kit";

const SLOTS = [
  { time: "8:00 AM", until: "9:00", taken: true },
  { time: "9:30 AM", until: "10:30", pick: true },
  { time: "11:00 AM", until: "12:00" },
  { time: "1:00 PM", until: "2:00", taken: true },
  { time: "2:30 PM", until: "3:30" },
];

const T = { date: 0.3, service: 0.8, customer: 1.3, notes: 1.8, check: 2.4, slots: 2.95, pick: 4.0, book: 4.8, done: 5.3, row: 5.7 };

function Input({ label, value, show, hint }: { label: string; value: string; show: boolean; hint?: string }) {
  return (
    <label className="block">
      <span className="text-[12px] font-semibold text-app-muted">{label}</span>
      <span
        className={cn(
          "mt-1 flex h-11 items-center rounded-xl border px-3 text-[13px] transition-colors duration-500",
          show ? "border-[rgb(57_120_246/0.35)] bg-app-surface text-app-fg ring-4 ring-[rgb(57_120_246/0.08)]" : "border-[rgb(16_24_39/0.08)] bg-app-surface text-app-muted/50",
        )}
      >
        <span className="truncate">{show ? value : "—"}</span>
        {hint && show ? <span className="ml-auto shrink-0 pl-2 text-[11px] text-app-muted">{hint}</span> : null}
      </span>
    </label>
  );
}

function BookingPanel({ t, compact }: { t: number; compact?: boolean }) {
  const checking = t >= T.check && t < T.slots;
  const booking = t >= T.book && t < T.done;
  const done = t >= T.done;
  return (
    <AppCard className="v2-app flex h-full flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Eyebrow>Appointments</Eyebrow>
          <p className="mt-1 font-display text-[1.35rem] font-semibold">Book appointment</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-app-info-bg px-2.5 py-1 text-[11px] font-semibold text-app-info">
          <Sparkles className="size-3.5" aria-hidden /> {AGENT.name} · AI
        </span>
      </div>

      <div className={cn("mt-4 grid gap-3", compact ? "grid-cols-2" : "grid-cols-2")}>
        <Input label="Date" value="Tue, Dec 15, 2026" show={t >= T.date} />
        <Input label="Service" value={CALLER.service} show={t >= T.service} hint={compact ? undefined : "60 min"} />
        <Input label="Customer" value={`${CALLER.name} · New customer`} show={t >= T.customer} />
        {compact ? null : <Input label="Notes" value={CALLER.concern} show={t >= T.notes} />}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <motion.span
          initial={false}
          animate={{ scale: checking ? 0.97 : 1 }}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-app-line bg-app-surface px-4 text-[13px] font-semibold shadow-[0_0_0_1px_rgba(16,24,39,.06),0_1px_2px_rgba(16,24,39,.04)]"
        >
          {checking ? <Loader2 className="size-4 animate-spin text-app-primary" aria-hidden /> : <CalendarDays className="size-4 text-app-primary" aria-hidden />}
          Check availability
        </motion.span>
        <span className="text-[12px] text-app-muted">{SHOP.timezone}</span>
      </div>

      <div className={cn("mt-3 grid gap-2", compact ? "grid-cols-3" : "grid-cols-5")}>
        {SLOTS.map((s, i) => {
          const visible = t >= T.slots + i * 0.08;
          const picked = s.pick && t >= T.pick;
          if (compact && i > 2) return null;
          return (
            <motion.span
              key={s.time}
              initial={false}
              animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : 8 }}
              transition={{ duration: 0.35, ease: EASE }}
              className={cn(
                "relative flex flex-col items-center rounded-xl border px-1 py-2 text-center",
                s.taken
                  ? "border-dashed border-app-line bg-app-surface2/60 text-app-muted/60"
                  : picked
                    ? "border-app-primary bg-app-primary text-white shadow-[0_10px_24px_-10px_rgba(57,120,246,0.95)]"
                    : "border-app-line bg-app-surface text-app-fg",
              )}
            >
              <span className={cn("text-[13px] font-semibold", s.taken && "line-through")}>{s.time}</span>
              <span className={cn("text-[10.5px]", picked ? "text-white/80" : "text-app-muted")}>{s.taken ? "Booked" : `until ${s.until}`}</span>
              {picked ? (
                <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-app-ok text-white ring-2 ring-white">
                  <Check className="size-3" strokeWidth={3} aria-hidden />
                </span>
              ) : null}
            </motion.span>
          );
        })}
      </div>

      <div className="mt-auto pt-4">
        <AnimatePresence mode="wait" initial={false}>
          {done ? (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="flex items-center gap-3 rounded-2xl bg-app-ok-bg px-4 py-3"
            >
              <span className="grid size-9 place-items-center rounded-full bg-app-ok text-white">
                <Check className="size-5" strokeWidth={3} aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-app-ok">Appointment confirmed</p>
                <p className="truncate text-[12px] text-app-ok/80">{CALLER.when} · {CALLER.name}</p>
              </div>
              <StatusBadge tone="success">AI booked</StatusBadge>
            </motion.div>
          ) : (
            <motion.span
              key="btn"
              exit={{ opacity: 0 }}
              animate={{ scale: booking ? 0.97 : 1, opacity: t >= T.pick ? 1 : 0.45 }}
              className="flex h-11 items-center justify-center gap-2 rounded-xl bg-app-primary text-[14px] font-semibold text-white"
            >
              {booking ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null} Book appointment
            </motion.span>
          )}
        </AnimatePresence>
        {!compact ? (
          <p className="mt-3 flex items-center gap-2 text-[12px] text-app-ok">
            <ShieldCheck className="size-4" aria-hidden /> Won’t invent open appointment times — only real availability
          </p>
        ) : null}
      </div>
    </AppCard>
  );
}

const ROWS = [
  { range: "8:00–9:00", name: "Sam Ortiz", cat: "Brake inspection", status: "Confirmed" },
  { range: CALLER.whenRange, name: CALLER.name, cat: CALLER.service, status: "Confirmed", isNew: true },
  { range: "1:00–2:00", name: "Priya Shah", cat: "Oil change", status: "Scheduled" },
];

function Agenda({ t, compact }: { t: number; compact?: boolean }) {
  const added = t >= T.row;
  return (
    <AppCard className="v2-app flex h-full flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-[15px] font-semibold">Shop calendar</p>
          <p className="text-[12px] text-app-muted">Live appointments for this location · {SHOP.timezone}</p>
        </div>
        {!compact ? <span className="rounded-xl border border-app-line px-3 py-1.5 text-[12px] font-semibold">Open appointments</span> : null}
      </div>
      <div className="mt-4 rounded-2xl border border-app-line">
        <p className="border-b border-app-line px-4 py-2.5 text-[12px] font-semibold text-app-muted">Tuesday, Dec 15</p>
        <ul className="divide-y divide-[rgb(16_24_39/0.06)]">
          {ROWS.map((r) => {
            if (r.isNew && !added) return null;
            return (
              <motion.li
                key={r.name}
                layout
                initial={r.isNew ? { opacity: 0, x: 24, backgroundColor: "rgba(57,120,246,0.12)" } : false}
                animate={{ opacity: 1, x: 0, backgroundColor: r.isNew ? ["rgba(57,120,246,0.12)", "rgba(57,120,246,0.06)"] : "rgba(0,0,0,0)" }}
                transition={{ duration: 0.6, ease: EASE }}
                className="flex items-center gap-3 px-4 py-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold">
                    {r.range} · {r.name}
                  </p>
                  <p className="truncate text-[12px] text-app-muted">{r.cat}</p>
                </div>
                {r.isNew ? <span className="rounded-full bg-app-primary px-2 py-0.5 text-[10px] font-bold text-white">NEW</span> : null}
                <StatusBadge>{r.status}</StatusBadge>
                {!compact ? <span className="text-[12px] font-semibold text-app-primary">Open</span> : null}
              </motion.li>
            );
          })}
        </ul>
      </div>
      {!compact ? (
        <div className="mt-3 rounded-2xl border border-app-line">
          <p className="border-b border-app-line px-4 py-2.5 text-[12px] font-semibold text-app-muted">Wednesday, Dec 16</p>
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-semibold">10:00–11:00 · Dana Whitfield</p>
              <p className="truncate text-[12px] text-app-muted">Oil change</p>
            </div>
            <StatusBadge>Scheduled</StatusBadge>
            <span className="text-[12px] font-semibold text-app-primary">Open</span>
          </div>
        </div>
      ) : null}
    </AppCard>
  );
}

/** Scene 4 — Sarah books a real open slot; the calendar updates. */
export function SceneBooking({ t, layout }: SceneProps) {
  if (layout === "wide") {
    return (
      <>
        <StageBackdrop />
        <Pos x={24} y={20} w={580} h={600}>
          <BookingPanel t={t} />
        </Pos>
        <Pos x={624} y={20} w={532} h={600}>
          <Agenda t={t} />
        </Pos>
      </>
    );
  }
  return (
    <>
      <StageBackdrop />
      <Pos x={14} y={12} w={392} h={430}>
        <BookingPanel t={t} compact />
      </Pos>
      <Pos x={14} y={454} w={392} h={296}>
        <Agenda t={t} compact />
      </Pos>
    </>
  );
}
