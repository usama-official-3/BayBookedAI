"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Bell,
  Calendar,
  CalendarCheck,
  CalendarPlus,
  CheckCircle2,
  ChevronDown,
  Crown,
  LayoutDashboard,
  MapPin,
  MousePointer2,
  Phone,
  PhoneCall,
  RefreshCw,
  Settings,
  Sun,
  Users,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { ShieldMark, StatusBadge, Wordmark, AppWindow } from "@/components/v2/app-ui";
import { AGENT, CALLER, SHOP } from "@/content/v2";
import { EASE, Pos, StageBackdrop, type SceneProps } from "./kit";

const T = { update: 2.2, row: 2.6, cursor: 4.4, click: 5.7, drawer: 6.0 };

const NAV = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Appointments", icon: Calendar },
  { label: "Calls", icon: Phone },
  { label: "Customers", icon: Users },
  { label: "Settings", icon: Settings },
];

const KPIS = [
  { label: "Calls Handled", icon: PhoneCall, from: 13, to: 14, delta: "+17%", color: "#7C3AED", stroke: "#8B7CF8", spark: [4, 6, 5, 8, 7, 9, 12] },
  { label: "AI Answered", icon: CheckCircle2, from: 8, to: 9, delta: "+29%", color: "#059669", stroke: "#34D399", spark: [3, 4, 4, 6, 5, 7, 9] },
  { label: "Appointments", icon: CalendarPlus, from: 5, to: 6, delta: "+20%", color: "#EA580C", stroke: "#FB923C", spark: [2, 3, 3, 4, 3, 5, 6] },
  { label: "Recovered", icon: RefreshCw, from: 2, to: 3, delta: "+50%", color: "#6366F1", stroke: "#818CF8", spark: [1, 1, 2, 1, 2, 2, 3] },
];

function Spark({ data, stroke }: { data: number[]; stroke: string }) {
  const max = Math.max(...data);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 70},${22 - (v / max) * 20}`).join(" ");
  return (
    <svg width="72" height="24" className="overflow-visible" aria-hidden>
      <polyline points={pts} fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="70" cy={22 - (data[data.length - 1] / max) * 20} r="2.5" fill={stroke} />
    </svg>
  );
}

function Rolling({ value }: { value: number }) {
  return (
    <span className="relative inline-flex overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={value} initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={{ duration: 0.5, ease: EASE }}>
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Kpi({ k, t, small }: { k: (typeof KPIS)[number]; t: number; small?: boolean }) {
  const Icon = k.icon;
  const v = t >= T.update ? k.to : k.from;
  return (
    <div className={cn("relative rounded-[1.1rem] border border-[rgb(16_24_39/0.08)] bg-app-surface shadow-[0_2px_8px_rgba(16,24,39,0.03)]", small ? "h-[5.6rem] p-3" : "h-[6.6rem] p-3.5")}>
      <div className="flex items-center gap-2">
        <span className="grid size-7 place-items-center rounded-full" style={{ background: `${k.color}14`, color: k.color }}>
          <Icon className="size-3.5" aria-hidden />
        </span>
        <span className="text-[12.5px] font-bold">{k.label}</span>
      </div>
      <div className="mt-1.5 flex items-center gap-2">
        <p className={cn("leading-none font-bold", small ? "text-[1.45rem]" : "text-[1.7rem]")}>
          <Rolling value={v} />
        </p>
        {!small ? (
          <span className="inline-flex items-center gap-0.5 rounded-full bg-[#15803D]/10 px-1.5 py-0.5 text-[10.5px] font-semibold text-[#15803D]">
            <ArrowUpRight className="size-3" aria-hidden /> {k.delta}
          </span>
        ) : null}
      </div>
      <span className="absolute right-3 bottom-3">
        <Spark data={t >= T.update ? k.spark : k.spark.slice(0, -1).concat(k.spark[k.spark.length - 2])} stroke={k.stroke} />
      </span>
    </div>
  );
}

const OLD_ACTIVITY = [
  { title: "Appointment · Sam Ortiz", sub: "Brake inspection · Tue 8:00 AM", status: "Confirmed" },
  { title: "Call from (555) 662-0931", sub: "Callback needed · 71s", status: "Completed" },
  { title: "Call from (555) 905-4410", sub: "No booking", status: "Missed" },
];

function Activity({ t, rows }: { t: number; rows: number }) {
  const fresh = t >= T.row;
  const hover = t >= T.click - 0.4;
  return (
    <div className="rounded-[1.1rem] border border-[rgb(16_24_39/0.08)] bg-app-surface">
      <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
        <p className="font-display text-[14px] font-semibold">Recent activity</p>
        <span className="text-[12px] font-semibold text-app-primary">View all</span>
      </div>
      <ul className="divide-y divide-[rgb(16_24_39/0.06)]">
        <AnimatePresence initial={false}>
          {fresh ? (
            <motion.li
              key="new-appt"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              transition={{ duration: 0.5, ease: EASE }}
              className={cn("overflow-hidden transition-colors", hover ? "bg-[rgb(57_120_246/0.1)]" : "bg-[rgb(57_120_246/0.05)]")}
            >
              <div className="flex items-center gap-3 px-4 py-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-app-ok-bg text-app-ok">
                  <CalendarCheck className="size-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold">Appointment · {CALLER.name}</p>
                  <p className="truncate text-[11.5px] text-app-muted">{CALLER.service} · AI booked by {AGENT.name}</p>
                </div>
                <span className="rounded-full bg-app-primary px-1.5 py-0.5 text-[9.5px] font-bold text-white">NEW</span>
                <StatusBadge>Confirmed</StatusBadge>
              </div>
            </motion.li>
          ) : null}
        </AnimatePresence>
        {fresh ? (
          <li className="flex items-center gap-3 px-4 py-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-app-info-bg text-app-primary">
              <PhoneCall className="size-4" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold">Call from {CALLER.phone}</p>
              <p className="truncate text-[11.5px] text-app-muted">Appointment Booked · 48s</p>
            </div>
            <StatusBadge>Completed</StatusBadge>
          </li>
        ) : null}
        {OLD_ACTIVITY.slice(0, fresh ? rows - 2 : rows).map((a) => (
          <li key={a.title} className="flex items-center gap-3 px-4 py-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-app-surface2 text-app-muted">
              {a.title.startsWith("Call") ? <PhoneCall className="size-4" aria-hidden /> : <CalendarCheck className="size-4" aria-hidden />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold">{a.title}</p>
              <p className="truncate text-[11.5px] text-app-muted">{a.sub}</p>
            </div>
            <StatusBadge>{a.status}</StatusBadge>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Detail({ t, className }: { t: number; className?: string }) {
  const open = t >= T.drawer;
  const rows = [
    ["Status", <StatusBadge key="s">Confirmed</StatusBadge>],
    ["Service", CALLER.service],
    ["When", CALLER.when],
    ["Timezone", SHOP.timezone],
    ["Booked by", `AI booked · ${AGENT.name}`],
    ["Customer", `${CALLER.name} · ${CALLER.phone}`],
    ["Vehicle", CALLER.vehicle],
    ["Notes", CALLER.concern],
  ] as const;
  return (
    <motion.div
      initial={false}
      animate={{ x: open ? 0 : "105%", opacity: open ? 1 : 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 32 }}
      className={cn("absolute z-20 bg-app-surface shadow-[-20px_0_60px_-20px_rgb(16_24_39/0.35)]", className)}
    >
      <div className="border-b border-app-line px-5 py-4">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-app-primary uppercase">Appointment</p>
        <p className="mt-1 font-display text-[1.15rem] font-semibold">{CALLER.name}</p>
        <div className="mt-3 flex gap-1 rounded-xl bg-app-surface2 p-1 text-[12px] font-semibold">
          {["Info", "Customer", "Call", "Activity"].map((tab, i) => (
            <span key={tab} className={cn("flex-1 rounded-lg py-1.5 text-center", i === 0 ? "bg-app-primary text-white" : "text-app-muted")}>
              {tab}
            </span>
          ))}
        </div>
      </div>
      <dl className="divide-y divide-[rgb(16_24_39/0.06)] px-5">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-4 py-2.5 text-[13px]">
            <dt className="text-app-muted">{k}</dt>
            <dd className="truncate text-right font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
    </motion.div>
  );
}

function Welcome({ t, compact }: { t: number; compact?: boolean }) {
  const up = t >= T.update;
  return (
    <div className={cn("relative overflow-hidden rounded-[1.25rem] bg-[#0B1220] text-white", compact ? "h-[9.5rem]" : "h-[8.6rem]")}>
      <Image src="/v2/welcome-banner.jpg" alt="" fill sizes="900px" className="object-cover object-[70%_60%] opacity-80" />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,#0B1220_10%,rgb(11_18_32/0.75)_50%,rgb(11_18_32/0.2))]" />
      <div className="relative flex h-full flex-col justify-center px-5">
        {compact ? <span className="mb-1.5 w-fit rounded-full bg-white/10 px-2.5 py-0.5 text-[10.5px] text-white/80">Mon, Dec 14 · 2:15 PM</span> : null}
        <p className="font-display text-[1.2rem] font-semibold">Welcome back, {SHOP.owner.first}!</p>
        {!compact ? <p className="text-[12px] text-white/65">Here&apos;s how BayBookedAI is performing at your shop today.</p> : null}
        <div className="mt-2.5 flex w-fit gap-4 rounded-xl border border-white/10 bg-white/[0.07] px-3 py-1.5 text-[11px]">
          <span>
            Calls handled <b className="ml-1 text-[13px]">{up ? 14 : 13}</b>
          </span>
          <span>
            Appointments <b className="ml-1 text-[13px]">{up ? 6 : 5}</b>
          </span>
          {!compact ? (
            <span>
              Answer rate <b className="ml-1 text-[13px]">100%</b>
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function Cursor({ t, path }: { t: number; path: { from: [number, number]; to: [number, number] } }) {
  const shown = t >= T.cursor && t < T.drawer + 1.2;
  const moved = t >= T.cursor + 0.2;
  const clicked = t >= T.click && t < T.click + 0.4;
  return (
    <motion.div
      className="pointer-events-none absolute z-30"
      initial={false}
      animate={{ left: moved ? path.to[0] : path.from[0], top: moved ? path.to[1] : path.from[1], opacity: shown ? 1 : 0 }}
      transition={{ left: { duration: 1.2, ease: EASE }, top: { duration: 1.2, ease: EASE }, opacity: { duration: 0.3 } }}
    >
      <MousePointer2 className="size-6 fill-[#101827] text-white drop-shadow" aria-hidden />
      {clicked ? <span className="v2-pulse absolute -top-2 -left-2 size-8 rounded-full bg-[#3978f6]/50" /> : null}
    </motion.div>
  );
}

/** Scene 6 — the real BayBookedAI dashboard, updated with the new booking. */
export function SceneDashboard({ t, layout }: SceneProps) {
  const bell = t >= 1.4;

  if (layout === "wide") {
    return (
      <>
        <StageBackdrop />
        <Pos x={20} y={14} w={1140} h={612}>
          <AppWindow className="h-full">
            <div className="v2-app flex h-full">
              {/* Sidebar — always dark, like the real app */}
              <aside className="flex w-[196px] shrink-0 flex-col bg-app-sidebar px-3 py-4 text-white">
                <div className="flex items-center gap-2.5 px-1.5">
                  <span className="grid size-9 place-items-center rounded-2xl bg-white/10">
                    <ShieldMark size={22} />
                  </span>
                  <div>
                    <Wordmark dark className="text-[14px]" />
                    <p className="text-[10.5px] text-white/50">Shop owner</p>
                  </div>
                </div>
                <nav className="mt-6 space-y-1">
                  {NAV.map(({ label, icon: Icon }, i) => (
                    <span
                      key={label}
                      className={cn(
                        "flex h-9 items-center gap-2.5 rounded-xl px-3 text-[12.5px] font-semibold",
                        i === 0 ? "bg-app-primary text-white shadow-[0_10px_24px_-10px_rgba(57,120,246,0.95)]" : "text-white/75",
                      )}
                    >
                      <Icon className="size-4" aria-hidden /> {label}
                    </span>
                  ))}
                </nav>
                <div className="mt-auto rounded-2xl bg-gradient-to-br from-[#1a3f7a] via-[#123056] to-[#0a1628] p-3">
                  <Crown className="size-4 text-[#fbbf24]" aria-hidden />
                  <p className="mt-1.5 text-[12px] font-semibold">Upgrade plan</p>
                  <p className="text-[10.5px] text-white/60">More minutes &amp; locations</p>
                  <span className="mt-2 block rounded-lg bg-white/10 py-1 text-center text-[11px] font-semibold">View plans</span>
                </div>
              </aside>

              <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-app-bg">
                {/* Top bar */}
                <div className="flex h-[52px] shrink-0 items-center justify-between border-b border-app-line bg-app-surface px-5">
                  <span className="flex items-center gap-2 rounded-xl border border-app-line px-2.5 py-1.5">
                    <MapPin className="size-3.5 text-app-primary" aria-hidden />
                    <span className="leading-tight">
                      <span className="block text-[9.5px] text-app-muted">Active location</span>
                      <span className="block text-[12px] font-semibold">{SHOP.location}</span>
                    </span>
                    <ChevronDown className="size-3.5 text-app-muted" aria-hidden />
                  </span>
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-8 place-items-center rounded-full border border-app-line">
                      <Sun className="size-4 text-app-muted" aria-hidden />
                    </span>
                    <span className="relative grid size-8 place-items-center rounded-full border border-app-line">
                      <Bell className="size-4" aria-hidden />
                      <motion.span initial={false} animate={{ scale: bell ? 1 : 0 }} className="absolute -top-1 -right-1 grid size-4 place-items-center rounded-full bg-[#EF4444] text-[9px] font-bold text-white">
                        1
                      </motion.span>
                    </span>
                    <span className="grid size-8 place-items-center rounded-full bg-app-primary text-[11px] font-bold text-white">{SHOP.owner.initials}</span>
                  </div>
                </div>

                <div className="flex min-h-0 flex-1 flex-col gap-3 p-4">
                  <div className="flex w-fit gap-1 rounded-2xl border border-app-line bg-app-surface p-1 text-[12px] font-semibold">
                    {["Overview", "Revenue", "Analytics"].map((tab, i) => (
                      <span key={tab} className={cn("rounded-xl px-3.5 py-1.5", i === 0 ? "bg-app-primary text-white" : "text-app-muted")}>
                        {tab}
                      </span>
                    ))}
                  </div>
                  <Welcome t={t} />
                  <div className="grid grid-cols-4 gap-3">
                    {KPIS.map((k) => (
                      <Kpi key={k.label} k={k} t={t} />
                    ))}
                  </div>
                  <Activity t={t} rows={3} />
                </div>

                <Detail t={t} className="top-0 right-0 bottom-0 w-[330px]" />
                <Cursor t={t} path={{ from: [620, 420], to: [300, 455] }} />
              </main>
            </div>
          </AppWindow>
        </Pos>
      </>
    );
  }

  return (
    <>
      <StageBackdrop />
      <Pos x={14} y={10} w={392} h={740} className="v2-app overflow-hidden rounded-[1.6rem] bg-app-bg shadow-[0_30px_80px_-30px_rgb(0_0_0/0.85)]">
        <div className="flex h-[52px] items-center justify-between bg-app-sidebar px-4 text-white">
          <span className="flex items-center gap-2">
            <ShieldMark size={22} />
            <Wordmark dark className="text-[14px]" />
          </span>
          <span className="flex items-center gap-2">
            <span className="relative grid size-8 place-items-center rounded-full bg-white/10">
              <Bell className="size-4" aria-hidden />
              <motion.span initial={false} animate={{ scale: bell ? 1 : 0 }} className="absolute -top-1 -right-1 grid size-4 place-items-center rounded-full bg-[#EF4444] text-[9px] font-bold">
                1
              </motion.span>
            </span>
            <span className="grid size-8 place-items-center rounded-full bg-app-primary text-[11px] font-bold">{SHOP.owner.initials}</span>
          </span>
        </div>
        <div className="flex flex-col gap-3 p-3">
          <Welcome t={t} compact />
          <div className="grid grid-cols-2 gap-2.5">
            {KPIS.map((k) => (
              <Kpi key={k.label} k={k} t={t} small />
            ))}
          </div>
          <Activity t={t} rows={3} />
        </div>
        <Detail t={t} className="inset-x-0 bottom-0 h-[460px] rounded-t-[1.4rem]" />
      </Pos>
    </>
  );
}
