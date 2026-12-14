"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import {
  CalendarDays,
  ChartNoAxesColumn,
  Clock3,
  DollarSign,
  Moon,
  Star,
  Sun,
  Users,
} from "lucide-react";
import { CountUp } from "@/components/ui/count-up";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { FEATURES } from "@/content/site";
import { cn } from "@/lib/cn";

const EASE = [0.16, 1, 0.3, 1] as const;

function CardHeader({
  icon: Icon,
  title,
  body,
}: {
  icon: typeof CalendarDays;
  title: string;
  body: string;
}) {
  return (
    <div>
      <span className="grid size-11 place-items-center rounded-xl bg-[linear-gradient(140deg,#eef4ff,#f1efff)] ring-1 ring-brand-100 dark:bg-[linear-gradient(140deg,#12224a,#1d1a48)]">
        <Icon className="size-5 text-brand-500" strokeWidth={2} aria-hidden />
      </span>
      <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-ink-900 sm:text-[1.35rem]">{title}</h3>
      <p className="mt-2 max-w-sm text-[0.95rem] leading-relaxed text-slate-600">{body}</p>
    </div>
  );
}

/* 1 — Calendar slots filling with booked ROs + rotating "booked by AI" toast */
const SLOTS = [
  [1, 0, 1, 1, 0, 1],
  [0, 1, 1, 0, 1, 1],
  [1, 1, 0, 1, 1, 0],
  [1, 0, 1, 1, 0, 1],
];
const BOOKINGS = [
  { job: "Brake inspection", time: "Mon · 8:30 AM" },
  { job: "Check engine light", time: "Tue · 9:30 AM" },
  { job: "Collision estimate", time: "Wed · 1:00 PM" },
  { job: "Oil change + rotation", time: "Thu · 11:00 AM" },
];

function CalendarVisual() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const [i, setI] = useState(0);

  // Only cycle while visible
  useEffect(() => {
    if (reduce || !inView) return;
    const id = window.setInterval(() => setI((v) => (v + 1) % BOOKINGS.length), 2600);
    return () => window.clearInterval(id);
  }, [reduce, inView]);

  const order = SLOTS.flat().map((filled, idx, arr) => (filled ? arr.slice(0, idx).filter(Boolean).length : 0));

  return (
    <div ref={ref} className="mt-8">
      <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <span key={d} className="pb-1 text-center text-[0.62rem] font-semibold tracking-wider text-slate-400 uppercase">
            {d}
          </span>
        ))}
        {SLOTS.flat().map((filled, idx) => (
          <motion.span
            key={idx}
            className={cn(
              "h-7 rounded-lg sm:h-8",
              filled
                ? "bg-[linear-gradient(135deg,#2f6fed,#6b5cff)] shadow-[0_6px_14px_-6px_rgb(47_111_237/0.7)]"
                : "border border-dashed border-slate-200 bg-slate-50",
            )}
            initial={filled && !reduce ? { opacity: 0, scale: 0.6 } : false}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.45, delay: 0.2 + order[idx] * 0.06, ease: EASE }}
          />
        ))}
      </div>

      <div className="mt-5 flex justify-center sm:justify-end">
        <div className="w-full max-w-[17rem]">
          <AnimatePresence mode="wait">
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="float-card flex items-center gap-3 rounded-2xl px-3.5 py-2.5"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-mint-500/10 text-mint-600">
                <CalendarDays className="size-4" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-ink-900">{BOOKINGS[i].job}</span>
                <span className="block text-xs text-slate-500">Booked by AI · {BOOKINGS[i].time}</span>
              </span>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/* 2 — Revenue area chart drawing itself */
function RevenueVisual() {
  const reduce = useReducedMotion();
  const line = "M0 92 C 40 88, 60 70, 95 72 S 150 50, 185 54 S 245 26, 280 30 S 330 10, 360 8";
  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-display text-4xl leading-none font-bold tracking-tight text-ink-900 sm:text-5xl">
            <CountUp to={20} prefix="$" suffix="K+" />
          </p>
          <p className="mt-2 text-xs text-slate-500">Est. monthly revenue recovered</p>
        </div>
        <span className="rounded-full bg-mint-500/10 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-mint-600">
          ↑ from missed calls
        </span>
      </div>
      <svg viewBox="0 0 360 100" className="mt-5 h-28 w-full overflow-visible sm:h-32" preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id="rev-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#2f6fed" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#2f6fed" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="rev-stroke" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#6b5cff" />
            <stop offset="60%" stopColor="#2f6fed" />
            <stop offset="100%" stopColor="#0ea5e9" />
          </linearGradient>
        </defs>
        {[25, 50, 75].map((y) => (
          <line key={y} x1="0" x2="360" y1={y} y2={y} stroke="#e4e9f2" strokeDasharray="3 5" />
        ))}
        <motion.path
          d={`${line} L 360 100 L 0 100 Z`}
          fill="url(#rev-fill)"
          initial={reduce ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.8 }}
        />
        <motion.path
          d={line}
          fill="none"
          stroke="url(#rev-stroke)"
          strokeWidth="3"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={reduce ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.6, ease: EASE }}
        />
      </svg>
    </div>
  );
}

/* 3 — Day/night orbit */
function OrbitVisual() {
  return (
    <div className="relative mx-auto mt-6 grid size-44 place-items-center sm:size-48">
      <span className="absolute inset-0 rounded-full border border-dashed border-slate-200" />
      <span className="absolute inset-6 rounded-full bg-[radial-gradient(circle,#eef4ff,transparent_70%)] dark:bg-[radial-gradient(circle,rgb(47_111_237/0.2),transparent_70%)]" />
      <div className="absolute inset-0 motion-safe:animate-orbit">
        <span className="absolute -top-3.5 left-1/2 grid size-7 -translate-x-1/2 place-items-center rounded-full bg-amber-50 text-amber-500 shadow-[0_4px_14px_-2px_rgb(251_191_36/0.6)] ring-1 ring-amber-100">
          <Sun className="size-4" aria-hidden />
        </span>
        <span className="absolute -bottom-3.5 left-1/2 grid size-7 -translate-x-1/2 place-items-center rounded-full bg-brand-50 text-brand-500 shadow-[0_4px_14px_-2px_rgb(47_111_237/0.5)] ring-1 ring-brand-100">
          <Moon className="size-4" aria-hidden />
        </span>
      </div>
      <div className="relative text-center">
        <p className="font-display text-4xl leading-none font-bold text-ink-900">24/7</p>
        <p className="mt-1.5 inline-flex items-center gap-1.5 text-[0.7rem] font-semibold text-mint-600">
          <span className="size-1.5 rounded-full bg-mint-500 motion-safe:animate-blink" />
          Always answering
        </p>
      </div>
    </div>
  );
}

/* 4 — Happy customer reply */
function CustomerVisual() {
  const reduce = useReducedMotion();
  return (
    <div className="mt-6 flex flex-col gap-2.5">
      <div className="self-start rounded-2xl rounded-bl-md bg-[linear-gradient(110deg,#2f6fed,#6b5cff)] px-3.5 py-2 text-[0.82rem] text-white">
        You&apos;re all set for Tue at 9:30 AM. See you then!
      </div>
      <div className="self-end rounded-2xl rounded-br-md bg-slate-100 px-3.5 py-2 text-[0.82rem] text-ink-900">
        Wow, that was quick. Thank you!
      </div>
      <div className="mt-1 flex items-center gap-1 self-end" role="img" aria-label="5 star experience">
        {[0, 1, 2, 3, 4].map((s) => (
          <motion.span
            key={s}
            initial={reduce ? false : { opacity: 0, scale: 0 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 + s * 0.1, type: "spring", stiffness: 400, damping: 14 }}
          >
            <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden />
          </motion.span>
        ))}
      </div>
    </div>
  );
}

/* 5 — Insights ring + key numbers */
function InsightsVisual() {
  const reduce = useReducedMotion();
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className="mt-6 flex items-center gap-5">
      <div className="relative grid size-24 shrink-0 place-items-center">
        <svg viewBox="0 0 80 80" className="absolute inset-0 -rotate-90" aria-hidden>
          <circle cx="40" cy="40" r={r} fill="none" stroke="var(--color-mist)" strokeWidth="7" />
          <motion.circle
            cx="40"
            cy="40"
            r={r}
            fill="none"
            stroke="url(#ins-grad)"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={c}
            initial={reduce ? false : { strokeDashoffset: c }}
            whileInView={{ strokeDashoffset: c * 0.25 }}
            viewport={{ once: true }}
            transition={{ duration: 1.5, ease: EASE }}
          />
          <defs>
            <linearGradient id="ins-grad" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0%" stopColor="#0ea5e9" />
              <stop offset="100%" stopColor="#6b5cff" />
            </linearGradient>
          </defs>
        </svg>
        <span className="font-display text-xl font-bold text-ink-900">
          <CountUp to={75} suffix="%" />
        </span>
      </div>
      <dl className="grid flex-1 gap-2 text-xs">
        {[
          ["Calls answered", "100%"],
          ["Bookings", "9 / 12"],
          ["Conversion", "75%"],
        ].map(([k, v]) => (
          <div key={k} className="flex items-center justify-between border-b border-line pb-1.5">
            <dt className="text-slate-500">{k}</dt>
            <dd className="font-semibold text-ink-900">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function FeaturesBento() {
  const f = FEATURES.items;
  return (
    <section id="features" aria-labelledby="features-heading" className="bg-mesh cv-auto relative overflow-x-clip py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 2xl:max-w-[88rem]">
        <SectionHeading
          id="features-heading"
          eyebrow="Why shops switch"
          title={
            <>
              {FEATURES.titleA} <span className="text-gradient">{FEATURES.titleAccent}</span>
            </>
          }
          body={FEATURES.body}
        />

        <div className="mt-16 grid grid-cols-1 gap-4 sm:mt-20 md:grid-cols-2 lg:grid-cols-6 lg:gap-5">
          <Reveal className="md:col-span-2 lg:col-span-3">
            <SpotlightCard className="h-full p-6 sm:p-8">
              <CardHeader icon={CalendarDays} title={f.appointments.title} body={f.appointments.body} />
              <CalendarVisual />
            </SpotlightCard>
          </Reveal>

          <Reveal delay={0.08} className="md:col-span-2 lg:col-span-3">
            <SpotlightCard className="h-full p-6 sm:p-8">
              <CardHeader icon={DollarSign} title={f.revenue.title} body={f.revenue.body} />
              <RevenueVisual />
            </SpotlightCard>
          </Reveal>

          <Reveal delay={0.04} className="lg:col-span-2">
            <SpotlightCard className="h-full p-6 sm:p-8">
              <CardHeader icon={Clock3} title={f.availability.title} body={f.availability.body} />
              <OrbitVisual />
            </SpotlightCard>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-2">
            <SpotlightCard className="h-full p-6 sm:p-8">
              <CardHeader icon={Users} title={f.customers.title} body={f.customers.body} />
              <CustomerVisual />
            </SpotlightCard>
          </Reveal>

          <Reveal delay={0.2} className="md:col-span-2 lg:col-span-2">
            <SpotlightCard className="h-full p-6 sm:p-8">
              <CardHeader icon={ChartNoAxesColumn} title={f.insights.title} body={f.insights.body} />
              <InsightsVisual />
            </SpotlightCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
