"use client";

import { AnimatePresence, motion } from "motion/react";
import { Bell, CalendarCheck, Clock, Mail, PhoneCall } from "lucide-react";
import { cn } from "@/lib/cn";
import { AppCard, PhoneFrame, StatusBadge } from "@/components/v2/app-ui";
import { CALLER, SHOP } from "@/content/v2";
import { EASE, Pos, StageBackdrop, type SceneProps } from "./kit";

const SUBJECT = `[${SHOP.name}] Appointment confirmed`;
const BODY = [
  `Shop: ${SHOP.name} — ${SHOP.location}`,
  `Address: ${SHOP.address}`,
  `Phone: ${SHOP.phone}`,
  `Customer: ${CALLER.name}`,
  `When (shop local): ${CALLER.when} (${SHOP.timezone})`,
  `Service: ${CALLER.service}`,
  `Vehicle: ${CALLER.vehicle}`,
  `Notes: ${CALLER.concern}`,
];
const T = { queued: 0.2, body: 0.5, delivered: 2.6, phone: 2.9, bell: 3.4 };

function EmailCard({ t }: { t: number }) {
  const delivered = t >= T.delivered;
  return (
    <AppCard className="v2-app flex h-full flex-col overflow-hidden">
      <div className="flex items-center gap-3 border-b border-app-line px-5 py-4">
        <span className="grid size-10 place-items-center rounded-full bg-app-info-bg text-app-primary">
          <Mail className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-semibold">{SHOP.name}</p>
          <p className="truncate text-[12px] text-app-muted">to {CALLER.email}</p>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={delivered ? "d" : "q"} initial={{ opacity: 0, y: 6 }} animate={{ opacity: t >= T.queued ? 1 : 0, y: 0 }} exit={{ opacity: 0, y: -6 }}>
            <StatusBadge>{delivered ? "Delivered" : "Queued"}</StatusBadge>
          </motion.span>
        </AnimatePresence>
      </div>
      <div className="px-5 pt-4">
        <p className="text-[11px] font-semibold tracking-[0.1em] text-app-muted uppercase">Subject</p>
        <p className="mt-1 font-display text-[16px] font-semibold">{SUBJECT}</p>
      </div>
      <div className="m-5 flex-1 rounded-2xl bg-app-surface2/70 p-4 font-mono text-[12.5px] leading-[1.75] text-app-fg/85">
        {BODY.map((line, i) => (
          <motion.p
            key={line}
            initial={false}
            animate={{ opacity: t >= T.body + i * 0.22 ? 1 : 0, x: t >= T.body + i * 0.22 ? 0 : -6 }}
            transition={{ duration: 0.3 }}
            className="truncate"
          >
            {line}
          </motion.p>
        ))}
      </div>
      <p className="border-t border-app-line px-5 py-3 text-[11.5px] text-app-muted">Simulated delivery · fictional demo data — no real email is sent.</p>
    </AppCard>
  );
}

const OLDER = [
  { icon: Clock, label: "24-hour reminder", when: "1h ago", subject: "Reminder — appointment in 24 hours", status: "Scheduled" },
  { icon: PhoneCall, label: "Callback created", when: "3h ago", subject: "New normal callback — Main St", status: "Delivered" },
];

function BellPanel({ t, compact }: { t: number; compact?: boolean }) {
  const fresh = t >= T.bell;
  return (
    <AppCard className="v2-app h-full overflow-hidden">
      <div className="flex items-center justify-between border-b border-app-line px-5 py-4">
        <div>
          <p className="font-display text-[15px] font-semibold">Notifications</p>
          <p className="text-[12px] text-app-muted">{fresh ? "1 new update" : "You're all caught up"}</p>
        </div>
        <span className="relative grid size-10 place-items-center rounded-full border border-app-line">
          <Bell className={cn("size-[18px]", fresh && "v2-shake")} aria-hidden />
          <motion.span
            initial={false}
            animate={{ scale: fresh ? 1 : 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 20 }}
            className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-[#EF4444] text-[10px] font-bold text-white"
          >
            1
          </motion.span>
        </span>
      </div>
      <ul className="divide-y divide-[rgb(16_24_39/0.06)]">
        <AnimatePresence initial={false}>
          {fresh ? (
            <motion.li
              key="new"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              transition={{ duration: 0.5, ease: EASE }}
              className="overflow-hidden bg-[rgb(57_120_246/0.05)]"
            >
              <div className="flex gap-3 px-5 py-3.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-app-ok-bg text-app-ok">
                  <CalendarCheck className="size-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center justify-between gap-2 text-[13px] font-semibold">
                    Booking confirmed <span className="text-[11px] font-normal text-app-muted">just now</span>
                  </p>
                  <p className="truncate text-[12px] text-app-muted">{SUBJECT}</p>
                  <StatusBadge className="mt-1.5">Delivered</StatusBadge>
                </div>
              </div>
            </motion.li>
          ) : null}
        </AnimatePresence>
        {OLDER.slice(0, compact ? 1 : 2).map(({ icon: Icon, ...n }) => (
          <li key={n.label} className="flex gap-3 px-5 py-3.5 opacity-75">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-app-surface2 text-app-muted">
              <Icon className="size-4" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex items-center justify-between gap-2 text-[13px] font-semibold">
                {n.label} <span className="text-[11px] font-normal text-app-muted">{n.when}</span>
              </p>
              <p className="truncate text-[12px] text-app-muted">{n.subject}</p>
              <StatusBadge className="mt-1.5">{n.status}</StatusBadge>
            </div>
          </li>
        ))}
      </ul>
      <p className="border-t border-app-line py-3 text-center text-[12px] font-semibold text-app-primary">View all</p>
    </AppCard>
  );
}

function LockScreen({ t }: { t: number }) {
  const show = t >= T.phone;
  return (
    <PhoneFrame>
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_30%_10%,#2a4f9a_0%,#14234a_45%,#070b14_100%)]" />
      <div className="relative pt-24 text-center text-white">
        <p className="text-[15px] font-medium text-white/80">Monday, December 14</p>
        <p className="font-display text-[5rem] leading-none font-semibold tracking-tight">2:15</p>
      </div>
      <div className="relative mt-8 px-3">
        <motion.div
          initial={false}
          animate={{ opacity: show ? 1 : 0, y: show ? 0 : -24, scale: show ? 1 : 0.96 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
          className="rounded-[1.4rem] bg-white/80 p-3.5 text-[#101827] shadow-[0_10px_30px_-10px_rgb(0_0_0/0.5)]"
        >
          <div className="flex items-center gap-2 text-[11px] text-[#101827]/60">
            <span className="grid size-5 place-items-center rounded-md bg-[#3978f6] text-white">
              <Mail className="size-3" aria-hidden />
            </span>
            MAIL <span className="ml-auto">now</span>
          </div>
          <p className="mt-1.5 text-[13px] font-semibold">{SHOP.name}</p>
          <p className="text-[12.5px] leading-snug">{SUBJECT}</p>
          <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-[#101827]/65">
            When (shop local): {CALLER.when} · Service: {CALLER.service}
          </p>
        </motion.div>
      </div>
    </PhoneFrame>
  );
}

/** Scene 5 — confirmation email to the customer, notification to the owner. */
export function SceneNotify({ t, layout }: SceneProps) {
  if (layout === "wide") {
    return (
      <>
        <StageBackdrop tint="rgb(16 185 129 / 0.14)" />
        <Pos x={30} y={10}>
          <LockScreen t={t} />
        </Pos>
        <Pos x={360} y={20} w={440} h={600}>
          <EmailCard t={t} />
        </Pos>
        <Pos x={820} y={20} w={336}>
          <BellPanel t={t} />
        </Pos>
      </>
    );
  }
  return (
    <>
      <StageBackdrop tint="rgb(16 185 129 / 0.14)" />
      <Pos x={60} y={6} style={{ transform: "scale(0.82)", transformOrigin: "top center", width: 300 }}>
        <LockScreen t={t} />
      </Pos>
      <Pos x={14} y={448} w={392}>
        <BellPanel t={t} compact />
      </Pos>
    </>
  );
}
