"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bot,
  Calendar,
  CalendarCheck,
  ChartLine,
  Check,
  Clock,
  Pause,
  Phone,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { AppWindow, StatusBadge } from "@/components/v2/app-ui";
import {
  AGENT,
  ALWAYS_ON_RULES,
  ANSWER_MODES,
  APPOINTMENTS,
  CALL_AUDIO,
  CALL_LINES,
  CALL_ROWS,
  CALLER,
  CATEGORIES,
  CUSTOMERS,
  INSTRUCTIONS_PREVIEW,
  SHOP,
  SPEECH_MODES,
  VOICES,
  VOLUME,
  WEEK,
} from "@/content/v2";

const TABS = [
  { id: "agent", label: "Agent", icon: Bot, hint: "Name, voice, answer mode and the script your AI follows." },
  { id: "calls", label: "Calls", icon: Phone, hint: "Every call with its status, booking result and transcript." },
  { id: "appointments", label: "Appointments", icon: Calendar, hint: "Bookings made by your AI or your team, with live status." },
  { id: "customers", label: "Customers", icon: Users, hint: "Callers become customers automatically — with vehicles." },
  { id: "availability", label: "Availability", icon: Clock, hint: "Opening hours, service categories and capacity rules." },
  { id: "analytics", label: "Analytics", icon: ChartLine, hint: "Calls, AI answers and recovered calls by day." },
] as const;
type TabId = (typeof TABS)[number]["id"];

/* ---------- small shared pieces ---------- */

function Card({ title, sub, right, children, className }: { title?: string; sub?: string; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-[1.1rem] border border-[rgb(16_24_39/0.08)] bg-app-surface p-4 shadow-[0_2px_8px_rgba(16,24,39,0.03)] sm:p-5", className)}>
      {title ? (
        <header className="mb-3 flex items-start justify-between gap-3">
          <div>
            <h4 className="font-display text-[15px] font-semibold text-app-fg">{title}</h4>
            {sub ? <p className="mt-0.5 text-[12.5px] text-app-muted">{sub}</p> : null}
          </div>
          {right}
        </header>
      ) : null}
      {children}
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-[12px] font-semibold text-app-muted">{label}</span>
      <div className="mt-1 flex h-10 items-center rounded-xl border border-app-line bg-app-surface px-3 text-[14px] text-app-fg">{children}</div>
    </label>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "h-8 shrink-0 rounded-full border px-3 text-[12.5px] font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary",
        active ? "border-app-primary bg-app-primary text-white" : "border-app-line bg-app-surface text-app-muted hover:text-app-fg",
      )}
    >
      {children}
    </button>
  );
}

/** A Supademo-style pulsing hotspot with a tooltip. */
function Hotspot({ label, className }: { label: string; className?: string }) {
  return (
    <span className={cn("group pointer-events-auto absolute z-10", className)}>
      <span className="relative grid size-5 place-items-center" tabIndex={0} aria-label={label}>
        <span className="v2-pulse absolute inset-0 rounded-full bg-app-primary/50" />
        <span className="relative size-2.5 rounded-full bg-app-primary ring-2 ring-white" />
      </span>
      <span className="pointer-events-none absolute top-7 left-1/2 z-20 w-56 -translate-x-1/2 rounded-xl bg-[#0b1220] px-3 py-2 text-[12px] leading-snug text-white opacity-0 shadow-xl transition group-focus-within:opacity-100 group-hover:opacity-100">
        {label}
      </span>
    </span>
  );
}

function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!msg) return;
    const id = setTimeout(() => setMsg(null), 2600);
    return () => clearTimeout(id);
  }, [msg]);
  const node = (
    <div className="pointer-events-none absolute inset-x-0 bottom-4 z-30 flex justify-center px-4" aria-live="polite">
      <AnimatePresence>
        {msg ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="flex items-center gap-2 rounded-xl bg-[#0b1220] px-4 py-2.5 text-[13px] font-semibold text-white shadow-2xl"
          >
            <ShieldCheck className="size-4 text-[#34d399]" aria-hidden /> {msg}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
  return { show: setMsg, node };
}

/* ---------- Agent ---------- */

function AgentTab({ toast }: { toast: (m: string) => void }) {
  const [voice, setVoice] = useState<string>(AGENT.voice);
  const [speech, setSpeech] = useState<string>(AGENT.speechMode);
  const [mode, setMode] = useState(0);
  const [provider, setProvider] = useState("OpenAI");
  const [playing, setPlaying] = useState<string | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => () => audio.current?.pause(), []);

  const selected = VOICES.find((v) => v.label === voice)!;
  const providers = ["OpenAI", "Google", "Amazon Polly"];

  const playSample = () => {
    if (!selected.sample) {
      toast("This voice plays live in your dashboard — demo samples are Google voices");
      return;
    }
    if (playing === selected.label) {
      audio.current?.pause();
      setPlaying(null);
      return;
    }
    audio.current?.pause();
    const a = new Audio(selected.sample);
    audio.current = a;
    a.onended = () => setPlaying(null);
    a.onerror = () => {
      setPlaying(null);
      toast("Sample couldn't load right now");
    };
    a.play()
      .then(() => setPlaying(selected.label))
      .catch(() => setPlaying(null));
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-4">
        <Card title="1 Identity" sub="How your AI introduces itself on calls">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Agent name">{AGENT.name}</Field>
            <Field label="Location">{`${SHOP.name} · ${SHOP.location}`}</Field>
          </div>
          <div className="mt-3">
            <span className="text-[12px] font-semibold text-app-muted">When should AI answer?</span>
            <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
              {ANSWER_MODES.map((m, i) => (
                <button
                  key={m.label}
                  type="button"
                  onClick={() => setMode(i)}
                  aria-pressed={mode === i}
                  className={cn(
                    "rounded-xl border px-3 py-2 text-left transition focus-visible:outline-2 focus-visible:outline-app-primary",
                    mode === i ? "border-app-primary bg-app-info-bg" : "border-app-line hover:bg-app-surface2",
                  )}
                >
                  <span className="block text-[13px] font-semibold text-app-fg">{m.label}</span>
                  <span className="block text-[11.5px] text-app-muted">{m.hint}</span>
                </button>
              ))}
            </div>
          </div>
        </Card>

        <Card title="2 Voice & speech" sub="Pick the voice callers will hear" className="relative">
          <Hotspot label="Choose any voice from the real catalog. Google samples play here; others play in your dashboard." className="top-4 right-4" />
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {providers.map((p) => (
              <Chip key={p} active={provider === p} onClick={() => setProvider(p)}>
                {p}
              </Chip>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {VOICES.filter((v) => v.provider === provider).map((v) => (
              <button
                key={v.label}
                type="button"
                onClick={() => setVoice(v.label)}
                aria-pressed={voice === v.label}
                className={cn(
                  "relative rounded-xl border px-3 py-2 text-left text-[13px] font-semibold transition focus-visible:outline-2 focus-visible:outline-app-primary",
                  voice === v.label ? "border-app-primary bg-app-info-bg text-app-info" : "border-app-line text-app-fg hover:bg-app-surface2",
                )}
              >
                {v.label}
                {v.recommended ? <span className="mt-0.5 block text-[10.5px] font-semibold text-app-ok">Recommended</span> : null}
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={playSample}
              className="flex h-9 items-center gap-2 rounded-xl bg-app-primary px-3.5 text-[13px] font-semibold text-white transition hover:bg-app-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary"
            >
              {playing === selected.label ? <Pause className="size-3.5 fill-current" aria-hidden /> : <Play className="size-3.5 fill-current" aria-hidden />}
              {playing === selected.label ? "Stop sample" : "Play sample"}
            </button>
            <span className="text-[12.5px] text-app-muted">
              Selected: <b className="text-app-fg">{voice}</b> · {selected.provider}
            </span>
          </div>
          <div className="mt-4">
            <span className="text-[12px] font-semibold text-app-muted">Speech mode</span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {SPEECH_MODES.map((s) => (
                <Chip key={s} active={speech === s} onClick={() => setSpeech(s)}>
                  {s}
                </Chip>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-4">
        <Card title="3 Instructions script" sub="What your AI knows and how it behaves">
          <pre className="max-h-56 overflow-auto rounded-xl bg-app-surface2 p-3 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap text-app-fg">{INSTRUCTIONS_PREVIEW}</pre>
        </Card>
        <Card title="Always-on rules" sub="Built in — they apply to every call" className="relative">
          <Hotspot label="Guardrails that can't be switched off: no invented times, no fake confirmations." className="top-4 right-4" />
          <ul className="space-y-2">
            {ALWAYS_ON_RULES.map((r) => (
              <li key={r} className="flex gap-2 text-[13px] text-app-fg">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-app-ok" aria-hidden /> {r}
              </li>
            ))}
          </ul>
        </Card>
        <div className="flex flex-wrap items-center justify-end gap-2 rounded-[1.1rem] border border-app-line bg-app-surface p-3">
          <span className="mr-auto text-[12px] text-app-muted">Draft · not yet published</span>
          <button type="button" onClick={() => toast("Demo only — draft not saved")} className="h-9 rounded-xl border border-app-line px-3.5 text-[13px] font-semibold text-app-fg hover:bg-app-surface2">
            Save draft
          </button>
          <button type="button" onClick={() => toast("Demo only — preview calls are disabled here")} className="h-9 rounded-xl border border-app-line px-3.5 text-[13px] font-semibold text-app-fg hover:bg-app-surface2">
            Preview
          </button>
          <button type="button" onClick={() => toast("Demo only — nothing was published")} className="h-9 rounded-xl bg-app-primary px-3.5 text-[13px] font-semibold text-white hover:bg-app-primary-hover">
            Publish
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Calls ---------- */

function CallsTab() {
  const [open, setOpen] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [cur, setCur] = useState(0);
  const audio = useRef<HTMLAudioElement>(null);
  const row = CALL_ROWS[open];

  const select = (i: number) => {
    audio.current?.pause();
    setPlaying(false);
    setOpen(i);
  };

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    else {
      a.pause();
      setPlaying(false);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
      <Card title="Calls" sub="Click a call to see what happened" className="relative overflow-hidden">
        <div className="-mx-4 overflow-x-auto sm:-mx-5">
          <table className="w-full min-w-[34rem] text-left text-[13px] whitespace-nowrap">
            <thead>
              <tr className="border-y border-app-line bg-app-surface2/60 text-[11.5px] font-semibold text-app-muted">
                {["#", "Caller", "Started", "Duration", "Status", "Booking"].map((h) => (
                  <th key={h} className="px-3 py-2 first:pl-4 sm:first:pl-5">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CALL_ROWS.map((c, i) => (
                <tr
                  key={c.caller}
                  onClick={() => select(i)}
                  className={cn("cursor-pointer border-b border-app-line transition last:border-0", open === i ? "bg-app-info-bg/70" : "hover:bg-app-surface2/60")}
                >
                  <td className="px-3 py-2.5 pl-4 text-app-muted sm:pl-5">{i + 1}</td>
                  <td className="px-3 py-2.5">
                    <button type="button" onClick={() => select(i)} className="text-left font-semibold text-app-fg focus-visible:outline-2 focus-visible:outline-app-primary">
                      {c.caller}
                      <span className="block text-[11.5px] font-normal text-app-muted">{c.name}</span>
                    </button>
                  </td>
                  <td className="px-3 py-2.5 text-app-muted">{c.started}</td>
                  <td className="px-3 py-2.5 font-mono text-[12px] text-app-fg">{c.duration}</td>
                  <td className="px-3 py-2.5">
                    <StatusBadge>{c.status}</StatusBadge>
                  </td>
                  <td className="px-3 py-2.5">
                    <StatusBadge>{c.booking}</StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="Call details" sub={`${row.caller} · ${row.started}`}>
        {"demo" in row && row.demo ? (
          <>
            <div className="flex items-center gap-3 rounded-xl bg-app-surface2 p-3">
              <button
                type="button"
                onClick={toggle}
                aria-label={playing ? "Pause recording" : "Play recording"}
                className="grid size-10 shrink-0 place-items-center rounded-full bg-app-primary text-white hover:bg-app-primary-hover"
              >
                {playing ? <Pause className="size-4 fill-current" aria-hidden /> : <Play className="ml-0.5 size-4 fill-current" aria-hidden />}
              </button>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-app-fg">Recording · demo voice</p>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-app-line">
                  <div className="h-full rounded-full bg-app-primary" style={{ width: `${(cur / 48.32) * 100}%` }} />
                </div>
              </div>
              <span className="font-mono text-[12px] text-app-muted">0:{String(Math.floor(cur)).padStart(2, "0")}</span>
              <audio ref={audio} src={CALL_AUDIO} preload="none" onTimeUpdate={(e) => setCur(e.currentTarget.currentTime)} onEnded={() => setPlaying(false)} />
            </div>
            <p className="mt-3 text-[11px] font-semibold tracking-[0.08em] text-app-muted uppercase">Transcript</p>
            <ol className="mt-2 max-h-72 space-y-2 overflow-y-auto pr-1">
              {CALL_LINES.map((l) => {
                const active = playing && cur >= l.start && cur < l.end + 0.4;
                return (
                  <li key={l.start} className={cn("flex gap-2 rounded-lg p-1.5 text-[13px] transition", active && "bg-app-info-bg")}>
                    <span className={cn("grid size-6 shrink-0 place-items-center rounded-full", l.speaker === "ai" ? "bg-app-primary text-white" : "bg-app-surface2 text-app-muted")}>
                      {l.speaker === "ai" ? <Bot className="size-3.5" aria-hidden /> : <UserRound className="size-3.5" aria-hidden />}
                    </span>
                    <span className="text-app-fg">{l.text}</span>
                  </li>
                );
              })}
            </ol>
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-app-line p-4 text-[13px] text-app-muted">
            <p className="font-semibold text-app-fg">{row.name}</p>
            <p className="mt-1">
              Status <StatusBadge className="ml-1">{row.status}</StatusBadge> · Booking <StatusBadge className="ml-1">{row.booking}</StatusBadge>
            </p>
            <p className="mt-3">In the dashboard you&apos;d see the recording and full transcript here. This demo includes the transcript for {CALLER.name}&apos;s call only.</p>
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------- Appointments ---------- */

const FILTERS = [
  { id: "all", label: "All" },
  { id: "upcoming", label: "Upcoming" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
  { id: "noshow", label: "No show" },
] as const;

function fmtWhen(s: string) {
  const d = new Date(s.replace(" ", "T"));
  return d.toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function AppointmentsTab() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [sel, setSel] = useState(0);
  const [tab, setTab] = useState("Info");
  const list = APPOINTMENTS.filter((a) => filter === "all" || a.group === filter);
  const a = APPOINTMENTS[sel];

  return (
    <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
      <Card title="Appointments" sub={`${SHOP.name} · ${SHOP.location}`}>
        <div className="-mx-1 mb-3 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {FILTERS.map((f) => (
            <Chip key={f.id} active={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </Chip>
          ))}
        </div>
        <ul className="divide-y divide-app-line rounded-xl border border-app-line">
          {list.length === 0 ? <li className="p-4 text-[13px] text-app-muted">No appointments.</li> : null}
          {list.map((x) => {
            const i = APPOINTMENTS.indexOf(x);
            return (
              <li key={x.customer}>
                <button
                  type="button"
                  onClick={() => setSel(i)}
                  className={cn("flex w-full items-center gap-3 px-3 py-2.5 text-left transition focus-visible:outline-2 focus-visible:outline-app-primary", sel === i ? "bg-app-info-bg/70" : "hover:bg-app-surface2/60")}
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-app-surface2 text-app-primary">
                    <CalendarCheck className="size-4" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 text-[13.5px] font-semibold text-app-fg">
                      <span className="truncate">{x.customer}</span>
                      {"isNew" in x && x.isNew ? <span className="rounded-full bg-app-primary px-1.5 text-[9.5px] font-bold text-white">NEW</span> : null}
                    </span>
                    <span className="block truncate text-[12px] text-app-muted">
                      {x.service} · {fmtWhen(x.when)}
                    </span>
                  </span>
                  <span className="hidden text-[11.5px] text-app-muted sm:inline">{x.source}</span>
                  <StatusBadge>{x.status}</StatusBadge>
                </button>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card title={a.customer} sub={`${a.service} · ${fmtWhen(a.when)}`}>
        <div className="flex gap-1 rounded-xl bg-app-surface2 p-1 text-[12px] font-semibold">
          {["Info", "Customer", "Call", "Activity"].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              aria-pressed={tab === t}
              className={cn("flex-1 rounded-lg py-1.5 transition", tab === t ? "bg-app-primary text-white" : "text-app-muted hover:text-app-fg")}
            >
              {t}
            </button>
          ))}
        </div>
        <dl className="mt-2 divide-y divide-app-line text-[13px]">
          {(tab === "Info"
            ? [
                ["Status", <StatusBadge key="s">{a.status}</StatusBadge>],
                ["Service", a.service],
                ["When", fmtWhen(a.when)],
                ["Timezone", SHOP.timezone],
                ["Booked by", a.source],
              ]
            : tab === "Customer"
              ? (() => {
                  const c = CUSTOMERS.find((c) => c.name === a.customer);
                  return [
                    ["Name", a.customer],
                    ["Phone", c?.phone ?? "—"],
                    ["Email", c?.email ?? "—"],
                    ["Vehicle", c?.vehicle ?? "—"],
                  ];
                })()
              : tab === "Call"
                ? [
                    ["Source call", a.source === "AI booked" ? "Linked call" : "No linked call"],
                    ["Answered by", a.source === "AI booked" ? `AI · ${AGENT.name}` : "—"],
                  ]
                : [
                    ["Created", a.source === "AI booked" ? `By ${AGENT.name} during the call` : "By shop staff"],
                    ["Confirmation email", a.status === "Confirmed" ? "Delivered (simulated)" : "—"],
                  ]
          ).map(([k, v]) => (
            <div key={String(k)} className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-app-muted">{k}</dt>
              <dd className="truncate text-right font-semibold text-app-fg">{v}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </div>
  );
}

/* ---------- Customers ---------- */

function CustomersTab() {
  const [q, setQ] = useState("");
  const list = CUSTOMERS.filter((c) => `${c.name} ${c.phone} ${c.email} ${c.vehicle}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <Card
      title="Customers"
      sub="Created automatically from calls and bookings"
      right={
        <label className="flex h-9 w-44 items-center gap-2 rounded-xl border border-app-line px-2.5 sm:w-60">
          <Search className="size-4 text-app-muted" aria-hidden />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search customers"
            aria-label="Search customers"
            className="w-full bg-transparent text-[13px] text-app-fg outline-none placeholder:text-app-muted"
          />
        </label>
      }
    >
      <div className="-mx-4 overflow-x-auto sm:-mx-5">
        <table className="w-full min-w-[36rem] text-left text-[13px] whitespace-nowrap">
          <thead>
            <tr className="border-y border-app-line bg-app-surface2/60 text-[11.5px] font-semibold text-app-muted">
              {["Name", "Phone", "Email", "Vehicle", "Type"].map((h) => (
                <th key={h} className="px-3 py-2 first:pl-4 sm:first:pl-5">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.name} className="border-b border-app-line last:border-0">
                <td className="px-3 py-2.5 pl-4 font-semibold text-app-fg sm:pl-5">{c.name}</td>
                <td className="px-3 py-2.5 font-mono text-[12px] text-app-muted">{c.phone}</td>
                <td className="px-3 py-2.5 text-app-muted">{c.email}</td>
                <td className="px-3 py-2.5 text-app-fg">{c.vehicle}</td>
                <td className="px-3 py-2.5">
                  <StatusBadge tone={c.type === "New" ? "info" : "neutral"}>{c.type}</StatusBadge>
                </td>
              </tr>
            ))}
            {list.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-6 text-center text-app-muted">
                  No customers match “{q}”.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

/* ---------- Availability ---------- */

function AvailabilityTab() {
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  return (
    <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
      <Card title="Weekly schedule" sub={`Opening hours · ${SHOP.timezone}`} className="relative">
        <Hotspot label="Your AI only offers times inside these hours — and only when a slot is really free." className="top-4 right-4" />
        <ul className="divide-y divide-app-line">
          {WEEK.map((d) => {
            const open = d.open && !closed[d.day];
            return (
              <li key={d.day} className="flex items-center justify-between gap-3 py-2.5 text-[13.5px]">
                <span className="w-24 font-semibold text-app-fg">{d.day}</span>
                <span className={cn("flex-1", open ? "text-app-fg" : "text-app-muted")}>{open ? d.open : "Closed"}</span>
                {d.open ? (
                  <button
                    type="button"
                    role="switch"
                    aria-checked={!!open}
                    aria-label={`${d.day} open`}
                    onClick={() => setClosed((c) => ({ ...c, [d.day]: !c[d.day] }))}
                    className={cn("relative h-6 w-10 rounded-full transition", open ? "bg-app-primary" : "bg-app-line")}
                  >
                    <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-all", open ? "left-[1.125rem]" : "left-0.5")} />
                  </button>
                ) : (
                  <span className="h-6 w-10" />
                )}
              </li>
            );
          })}
        </ul>
      </Card>
      <div className="space-y-4">
        <Card title="Service categories" sub="Durations your AI books against">
          <ul className="space-y-2">
            {CATEGORIES.map((c) => (
              <li key={c.name} className="flex items-center justify-between rounded-xl bg-app-surface2 px-3 py-2 text-[13px]">
                <span className="font-semibold text-app-fg">{c.name}</span>
                <span className="text-app-muted">{c.duration} min</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Capacity rules">
          <dl className="grid grid-cols-2 gap-2 text-[13px]">
            {[
              ["Max per slot", "1"],
              ["Slot interval", "30 min"],
              ["Buffer", "0 min"],
              ["Hold TTL", "180 s"],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-app-line px-3 py-2">
                <dt className="text-[11.5px] text-app-muted">{k}</dt>
                <dd className="font-semibold text-app-fg">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </div>
  );
}

/* ---------- Analytics ---------- */

const SERIES = [
  { key: "incoming", label: "Incoming", color: "#3978F6", dashed: false },
  { key: "aiAnswered", label: "AI answered", color: "#059669", dashed: false },
  { key: "recovered", label: "Recovered", color: "#D97706", dashed: true },
] as const;

function AnalyticsTab() {
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const [hover, setHover] = useState<number | null>(null);
  // Draw at the real pixel width so text stays 11px at every screen size.
  const wrap = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(640);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = W < 500 ? 220 : 280;
  const P = { l: 30, r: 22, t: 12, b: 28 };
  const max = 18;
  const x = (i: number) => P.l + (i / (VOLUME.days.length - 1)) * (W - P.l - P.r);
  const y = (v: number) => P.t + (1 - v / max) * (H - P.t - P.b);
  const totals = useMemo(
    () => ({
      incoming: VOLUME.incoming.reduce((a, b) => a + b, 0),
      ai: VOLUME.aiAnswered.reduce((a, b) => a + b, 0),
      rec: VOLUME.recovered.reduce((a, b) => a + b, 0),
    }),
    [],
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Calls handled", totals.incoming, "Last 7 days"],
          ["AI answered", totals.ai, `${Math.round((totals.ai / totals.incoming) * 100)}% of calls`],
          ["Recovered", totals.rec, "Missed calls won back"],
          ["Appointments", 23, "Booked by AI + staff"],
        ].map(([k, v, s]) => (
          <div key={k as string} className="rounded-[1.1rem] border border-app-line bg-app-surface p-3.5">
            <p className="text-[12px] font-semibold text-app-muted">{k}</p>
            <p className="mt-1 font-display text-[1.6rem] font-semibold text-app-fg tabular-nums">{v}</p>
            <p className="text-[11.5px] text-app-muted">{s}</p>
          </div>
        ))}
      </div>
      <Card
        title="Call volume by day"
        sub="Dec 8 – Dec 14 · fictional demo data"
        right={
          <div className="flex flex-wrap justify-end gap-1.5">
            {SERIES.map((s) => (
              <button
                key={s.key}
                type="button"
                aria-pressed={!hidden[s.key]}
                onClick={() => setHidden((h) => ({ ...h, [s.key]: !h[s.key] }))}
                className={cn("flex h-7 items-center gap-1.5 rounded-full border border-app-line px-2.5 text-[11.5px] font-semibold transition", hidden[s.key] ? "text-app-muted/60" : "text-app-fg")}
              >
                <span className="h-0.5 w-3 rounded" style={{ background: hidden[s.key] ? "#cbd5e1" : s.color }} />
                {s.label}
              </button>
            ))}
          </div>
        }
      >
        <div ref={wrap} className="relative">
          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Line chart of incoming, AI answered and recovered calls per day">
            {[0, 6, 12, 18].map((v) => (
              <g key={v}>
                <line x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} stroke="var(--color-app-line)" />
                <text x={P.l - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="var(--color-app-muted)">
                  {v}
                </text>
              </g>
            ))}
            {VOLUME.days.map((d, i) => (
              <text key={d} x={x(i)} y={H - 8} opacity={W < 460 && i % 2 === 1 && i !== VOLUME.days.length - 1 ? 0 : 1} textAnchor={i === 0 ? "start" : i === VOLUME.days.length - 1 ? "end" : "middle"} fontSize="11" fill="var(--color-app-muted)">
                {d}
              </text>
            ))}
            {hover !== null ? <line x1={x(hover)} x2={x(hover)} y1={P.t} y2={H - P.b} stroke="var(--color-app-line)" strokeWidth="1.5" /> : null}
            {SERIES.filter((s) => !hidden[s.key]).map((s) => {
              const data = VOLUME[s.key];
              const d = data.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
              return (
                <g key={s.key}>
                  <motion.path
                    d={d}
                    fill="none"
                    stroke={s.color}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={s.dashed ? "6 5" : undefined}
                    initial={{ pathLength: s.dashed ? 1 : 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                  />
                  {data.map((v, i) => (
                    <circle key={i} cx={x(i)} cy={y(v)} r={hover === i ? 4.5 : 3} fill="white" stroke={s.color} strokeWidth="2" />
                  ))}
                </g>
              );
            })}
            {VOLUME.days.map((d, i) => (
              <rect
                key={d}
                x={x(i) - (W - P.l - P.r) / 12}
                y={P.t}
                width={(W - P.l - P.r) / 6}
                height={H - P.t - P.b}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
              />
            ))}
          </svg>
          {hover !== null ? (
            <div
              className="pointer-events-none absolute top-2 rounded-xl bg-[#0b1220] px-3 py-2 text-[12px] text-white shadow-xl"
              style={{ left: `${(x(hover) / W) * 100}%`, transform: `translateX(${hover > 3 ? "-110%" : "10%"})` }}
            >
              <p className="font-semibold">{VOLUME.days[hover]}</p>
              {SERIES.map((s) => (
                <p key={s.key} className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full" style={{ background: s.color }} /> {s.label}: <b>{VOLUME[s.key][hover]}</b>
                </p>
              ))}
            </div>
          ) : null}
        </div>
      </Card>
    </div>
  );
}

/* ---------- Explorer shell ---------- */

export function ProductExplorer() {
  const [tab, setTab] = useState<TabId>("agent");
  const { show, node } = useToast();
  const current = TABS.find((t) => t.id === tab)!;

  return (
    <div>
      <div role="tablist" aria-label="Product areas" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={tab === id}
            aria-controls="explorer-panel"
            onClick={() => setTab(id)}
            className={cn(
              "flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[13.5px] font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7aa5ff]",
              tab === id ? "border-[#0b1221] bg-[#0b1221] text-white dark:border-white dark:bg-white dark:text-[#05080f]" : "border-[#0e1726]/12 bg-white/60 text-[#0e1726]/70 hover:border-[#0e1726]/25 hover:text-[#0e1726] dark:border-white/12 dark:bg-transparent dark:text-white/70 dark:hover:border-white/25 dark:hover:text-white",
            )}
          >
            <Icon className="size-4" aria-hidden /> {label}
          </button>
        ))}
      </div>
      <p className="mt-3 text-center text-[14px] text-[#0e1726]/55 dark:text-white/55">{current.hint}</p>

      <AppWindow className="relative mt-6" title={`BayBookedAI · ${current.label}`}>
        <div id="explorer-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="v2-app relative min-h-[34rem] bg-app-bg p-3 sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.18em] text-app-primary uppercase">{SHOP.name}</p>
              <h3 className="font-display text-[1.25rem] font-semibold text-app-fg">{current.label}</h3>
            </div>
            <span className="flex items-center gap-1.5 rounded-full bg-app-warn-bg px-2.5 py-1 text-[11.5px] font-semibold text-app-warn">
              <Sparkles className="size-3.5" aria-hidden /> Interactive demo · fictional data
            </span>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
              {tab === "agent" ? <AgentTab toast={show} /> : null}
              {tab === "calls" ? <CallsTab /> : null}
              {tab === "appointments" ? <AppointmentsTab /> : null}
              {tab === "customers" ? <CustomersTab /> : null}
              {tab === "availability" ? <AvailabilityTab /> : null}
              {tab === "analytics" ? <AnalyticsTab /> : null}
            </motion.div>
          </AnimatePresence>
          {node}
        </div>
      </AppWindow>
      <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[12px] text-[#0e1726]/45 dark:text-white/40">
        <Check className="size-3.5" aria-hidden /> Nothing here connects to a live account — no calls, bookings or emails are created.
      </p>
    </div>
  );
}
