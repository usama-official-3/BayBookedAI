"use client";

import { motion } from "motion/react";
import { PhoneForwarded, PhoneMissed, Settings2 } from "lucide-react";
import { AiOrb, PhoneFrame, StatusBadge, Wave } from "@/components/v2/app-ui";
import { AGENT, SHOP } from "@/content/v2";
import { CallScreen, fmt, Pos, Show, StageBackdrop, type SceneProps } from "./kit";

const CONNECT_AT = 2.6;

function ShopNode() {
  return (
    <div className="rounded-[1.4rem] border border-white/10 bg-[#0d1524]/95 p-4 text-white">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-xl bg-[#3a1418] text-[#ff8a80]">
          <PhoneMissed className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-white/45 uppercase">Your shop number</p>
          <p className="font-mono text-[15px]">{SHOP.phone}</p>
        </div>
        <StatusBadge tone="danger">Missed</StatusBadge>
      </div>
      <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-white/[0.04] px-3 py-2.5">
        <Settings2 className="mt-0.5 size-4 shrink-0 text-[#8fb4ff]" aria-hidden />
        <p className="text-[12.5px] leading-snug text-white/70">
          <span className="text-white/45">When should AI answer?</span>
          <br />
          <span className="font-semibold text-white">When we miss the call</span> — Staff first — AI if no answer or busy
        </p>
      </div>
    </div>
  );
}

function AiNode({ t }: { t: number }) {
  const connected = t >= CONNECT_AT;
  return (
    <div className="flex flex-col items-center rounded-[1.6rem] border border-[#3978f6]/30 bg-[linear-gradient(180deg,#0f1d36,#0b1322)] px-6 pt-6 pb-5 text-center text-white shadow-[0_0_80px_-20px_rgb(57_120_246/0.6)]">
      <AiOrb speaking={connected} size={140} />
      <p className="mt-2 font-display text-xl font-semibold">{AGENT.name}</p>
      <p className="text-[13px] text-white/55">AI receptionist · {SHOP.name}</p>
      <div className="mt-3 flex items-center gap-2">
        <StatusBadge tone={connected ? "success" : "info"}>{connected ? "Connected" : "Answering…"}</StatusBadge>
        {connected ? <span className="font-mono text-xs text-white/60">{fmt(t - CONNECT_AT)}</span> : null}
      </div>
      <Wave active={connected} bars={24} className="mt-4 h-7" barClassName="bg-[linear-gradient(180deg,#8fb4ff,#3978f6)]" />
      <p className="mt-3 flex items-center gap-1.5 text-[11px] text-white/45">
        <PhoneForwarded className="size-3.5" aria-hidden /> AI number · <span className="font-mono">{SHOP.aiNumber}</span>
      </p>
    </div>
  );
}

/** Scene 2 — the unanswered call forwards to BayBookedAI, which answers. */
export function SceneTransfer({ t, layout }: SceneProps) {
  const connected = t >= CONNECT_AT;
  const draw = Math.min(1, Math.max(0, (t - 0.5) / 1.7));

  if (layout === "wide") {
    return (
      <>
        <StageBackdrop />
        <Pos x={40} y={10}>
          <PhoneFrame>
            <CallScreen state={connected ? "connected" : "connecting"} seconds={t - CONNECT_AT} />
          </PhoneFrame>
        </Pos>
        <Pos x={390} y={60} w={340}>
          <Show when x={-20} y={0}>
            <ShopNode />
          </Show>
        </Pos>
        <svg className="pointer-events-none absolute top-0 left-0" width="1180" height="640" aria-hidden>
          <path d="M560 238 C 560 360, 640 380, 772 372" fill="none" className="stroke-[#0e1726]/10 dark:stroke-white/10" strokeWidth="2" />
          <motion.path
            d="M560 238 C 560 360, 640 380, 772 372"
            fill="none"
            stroke="#6b9bff"
            strokeWidth="2.5"
            strokeLinecap="round"
            initial={false}
            animate={{ pathLength: draw }}
            transition={{ duration: 0.15 }}
          />
          {draw >= 1 ? <path d="M560 238 C 560 360, 640 380, 772 372" fill="none" strokeWidth="2.5" className="v2-dash stroke-[#3978f6] dark:stroke-[#bcd3ff]" /> : null}
          <text x="590" y="298" className="fill-[#0e1726]/50 dark:fill-white/50" fontSize="12" fontFamily="var(--font-sans)">
            Forward when no answer
          </text>
        </svg>
        <Pos x={780} y={120} w={350}>
          <Show when={t > 1.6} scale={0.94} y={0}>
            <AiNode t={t} />
          </Show>
        </Pos>
        <Pos x={390} y={520} w={740}>
          <Show when={t > 3.2}>
            <p className="font-display text-[1.35rem] leading-snug text-[#0b1221]/90 dark:text-white/90">“{AGENT.greeting}”</p>
          </Show>
        </Pos>
      </>
    );
  }

  return (
    <>
      <StageBackdrop />
      <Pos x={24} y={18} w={372}>
        <ShopNode />
      </Pos>
      <svg className="pointer-events-none absolute top-0 left-0" width="420" height="760" aria-hidden>
        <line x1="210" y1="166" x2="210" y2="246" className="stroke-[#0e1726]/10 dark:stroke-white/10" strokeWidth="2" />
        <motion.line x1="210" y1="166" x2="210" y2="246" stroke="#6b9bff" strokeWidth="2.5" initial={false} animate={{ pathLength: draw }} transition={{ duration: 0.15 }} />
      </svg>
      <Pos x={44} y={250} w={332}>
        <Show when={t > 1.6} scale={0.94} y={0}>
          <AiNode t={t} />
        </Show>
      </Pos>
      <Pos x={24} y={640} w={372}>
        <Show when={t > 3.2}>
          <p className="text-center font-display text-[1.05rem] leading-snug text-[#0b1221]/90 dark:text-white/90">“{AGENT.greeting}”</p>
        </Show>
      </Pos>
    </>
  );
}
