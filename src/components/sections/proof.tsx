"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { Quote, Star } from "lucide-react";
import { CountUp } from "@/components/ui/count-up";
import { Reveal } from "@/components/ui/reveal";
import { STATS, TESTIMONIAL } from "@/content/site";

export function Proof() {
  const reduce = useReducedMotion();
  const words = TESTIMONIAL.quote.split(" ");

  return (
    <section aria-labelledby="proof-heading" className="cv-auto relative bg-surface py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 2xl:max-w-[88rem]">
        <Reveal>
          <div className="ring-gradient relative overflow-hidden rounded-[2rem] bg-[linear-gradient(150deg,#ffffff_0%,#f5f8ff_55%,#f3f1ff_100%)] p-6 dark:bg-[linear-gradient(150deg,#0f1930_0%,#0c1527_55%,#15143a_100%)] shadow-[var(--shadow-card)] sm:p-10 lg:p-14">
            <div
              className="pointer-events-none absolute -top-32 -right-32 size-[28rem] rounded-full bg-[radial-gradient(closest-side,rgb(107_92_255/0.14),transparent)]"
              aria-hidden
            />
            <div
              className="pointer-events-none absolute -bottom-40 -left-24 size-[26rem] rounded-full bg-[radial-gradient(closest-side,rgb(14_165_233/0.12),transparent)]"
              aria-hidden
            />

            <div className="relative grid items-center gap-10 lg:grid-cols-[auto_1fr] lg:gap-14">
              {/* Portrait */}
              <figure className="mx-auto flex flex-col items-center lg:mx-0 lg:items-start">
                <div className="relative">
                  <div className="absolute -inset-1.5 rounded-[1.8rem] bg-[linear-gradient(140deg,#6b5cff,#2f6fed,#0ea5e9)]" aria-hidden />
                  <div className="relative size-40 overflow-hidden rounded-[1.6rem] border-4 border-surface sm:size-48 lg:size-56">
                    <Image
                      src={TESTIMONIAL.image}
                      alt={`${TESTIMONIAL.name}, ${TESTIMONIAL.role}`}
                      fill
                      sizes="(min-width: 1024px) 14rem, 12rem"
                      className="object-cover"
                    />
                  </div>
                  <span className="absolute -right-3 -bottom-3 grid size-12 place-items-center rounded-2xl bg-[linear-gradient(135deg,#6b5cff,#2f6fed)] shadow-[var(--shadow-glow)]">
                    <Quote className="size-5 fill-white text-white" aria-hidden />
                  </span>
                </div>
                <figcaption className="mt-6 text-center lg:text-left">
                  <span className="block font-display text-lg font-bold text-ink-900">— {TESTIMONIAL.name}</span>
                  <span className="mt-0.5 block text-sm text-slate-500">{TESTIMONIAL.role}</span>
                  <span className="mt-2 flex justify-center gap-0.5 lg:justify-start" role="img" aria-label="5 out of 5 stars">
                    {[0, 1, 2, 3, 4].map((s) => (
                      <Star key={s} className="size-3.5 fill-amber-400 text-amber-400" aria-hidden />
                    ))}
                  </span>
                </figcaption>
              </figure>

              {/* Quote + stats */}
              <div>
                <blockquote
                  id="proof-heading"
                  className="font-display text-[1.4rem] leading-[1.38] font-semibold tracking-[-0.02em] text-balance text-ink-900 sm:text-[1.85rem] lg:text-[2.1rem]"
                >
                  {reduce
                    ? TESTIMONIAL.quote
                    : words.map((w, i) => (
                        <motion.span
                          key={`${w}-${i}`}
                          className="inline"
                          initial={{ opacity: 0.15 }}
                          whileInView={{ opacity: 1 }}
                          viewport={{ once: true, amount: 1 }}
                          transition={{ duration: 0.5, delay: i * 0.035 }}
                        >
                          {w}{" "}
                        </motion.span>
                      ))}
                </blockquote>

                <dl className="mt-10 grid grid-cols-3 gap-3 border-t border-line pt-8 sm:gap-6">
                  {STATS.map((s, i) => (
                    <div key={s.label} className={i > 0 ? "border-l border-line pl-3 sm:pl-6" : ""}>
                      <dt className="font-display text-[1.55rem] leading-none font-bold tracking-tight min-[400px]:text-[1.75rem] sm:text-5xl lg:text-[3.2rem]">
                        <CountUp to={s.value} prefix={s.prefix} suffix={s.suffix} className="text-gradient" />
                      </dt>
                      <dd className="mt-2.5 text-xs leading-snug text-slate-500 sm:text-sm">{s.label}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
