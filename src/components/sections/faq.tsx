"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, MessageCircle, Plus } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Eyebrow } from "@/components/ui/section-heading";
import { CTA_LINKS, FAQ } from "@/content/site";
import { cn } from "@/lib/cn";

const EASE = [0.16, 1, 0.3, 1] as const;

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();
  const reduce = useReducedMotion();

  return (
    <section id="faq" aria-labelledby="faq-heading" className="relative bg-canvas py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 2xl:max-w-[88rem]">
        <Reveal className="lg:sticky lg:top-32 lg:self-start">
          <Eyebrow>{FAQ.eyebrow}</Eyebrow>
          <h2
            id="faq-heading"
            className="mt-5 font-display text-[2.2rem] leading-[1.06] font-bold tracking-[-0.035em] text-ink-900 sm:text-5xl lg:text-[3.2rem]"
          >
            {FAQ.title}
          </h2>
          <p className="mt-4 max-w-sm text-base leading-relaxed text-slate-600 sm:text-lg">{FAQ.body}</p>

          <div className="card mt-8 hidden max-w-sm rounded-3xl p-6 lg:block">
            <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-500 ring-1 ring-brand-100">
              <MessageCircle className="size-5" aria-hidden />
            </span>
            <p className="mt-4 font-display text-lg font-bold text-ink-900">Still have questions?</p>
            <p className="mt-1 text-sm text-slate-600">Hear the AI answer a real call on a live demo.</p>
            <a
              href={CTA_LINKS.bookDemo}
              className="group mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-500 transition-colors hover:text-brand-600"
            >
              Book a Demo
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </a>
          </div>
        </Reveal>

        <ul className="flex flex-col gap-3">
          {FAQ.items.map((item, i) => {
            const isOpen = open === i;
            const panelId = `${base}-panel-${i}`;
            const btnId = `${base}-btn-${i}`;
            return (
              <motion.li
                key={item.q}
                initial={reduce ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.6, delay: i * 0.05, ease: EASE }}
                className={cn(
                  "overflow-hidden rounded-2xl border bg-surface transition-[border-color,box-shadow] duration-500",
                  isOpen
                    ? "border-brand-200 shadow-[0_18px_44px_-24px_rgb(47_111_237/0.45)]"
                    : "border-line shadow-[0_1px_2px_rgb(16_24_40/0.04)] hover:border-brand-100",
                )}
              >
                <h3>
                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center gap-4 px-5 py-5 text-left sm:px-6 sm:py-6"
                  >
                    <span
                      className={cn(
                        "font-display text-sm font-bold tabular-nums transition-colors",
                        isOpen ? "text-brand-500" : "text-slate-300",
                      )}
                    >
                      0{i + 1}
                    </span>
                    <span className="flex-1 font-display text-base font-semibold tracking-tight text-ink-900 sm:text-lg">
                      {item.q}
                    </span>
                    <span
                      className={cn(
                        "grid size-9 shrink-0 place-items-center rounded-full border transition-[transform,background-color,border-color,color] duration-500",
                        isOpen
                          ? "rotate-45 border-transparent bg-[linear-gradient(135deg,#6b5cff,#2f6fed)] text-white"
                          : "border-line text-slate-500",
                      )}
                    >
                      <Plus className="size-4" aria-hidden />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={btnId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease: EASE }}
                    >
                      <p className="px-5 pb-6 pl-[3.25rem] text-[0.95rem] leading-relaxed text-slate-600 sm:px-6 sm:pl-[3.6rem]">
                        {item.a}
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
