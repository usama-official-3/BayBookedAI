"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Play } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { AfterHoursFilm } from "@/components/v2/film/after-hours-film";
import { ThemeToggle } from "@/components/ui/theme-toggle";

/** Logo that follows the theme. */
function ThemedLogo({ size, className }: { size: number; className?: string }) {
  return (
    <>
      <span className="inline-flex dark:hidden">
        <Logo tone="dark" size={size} className={className} />
      </span>
      <span className="hidden dark:inline-flex">
        <Logo tone="light" size={size} className={className} />
      </span>
    </>
  );
}

const EASE = [0.16, 1, 0.3, 1] as const;

export function V2Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[#0e1726]/[0.06] bg-[#f6f8fc]/75 backdrop-blur-xl dark:border-white/[0.06] dark:bg-[#05080f]/70">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-5 sm:px-8">
        <Link href="/v2" aria-label="BayBookedAI Version 2 home" className="shrink-0">
          <ThemedLogo size={30} className="text-[17px]" />
        </Link>
        <span className="hidden rounded-full border border-[#3978f6]/40 bg-[#3978f6]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#2459d1] sm:inline dark:text-[#9cbcff]">Version 2</span>
        <nav className="ml-6 hidden items-center gap-6 text-[14px] text-[#0e1726]/65 lg:flex dark:text-white/65" aria-label="Version 2 sections">
          <a href="#story" className="transition hover:text-white">
            The full call
          </a>
          <a href="#explore" className="transition hover:text-white">
            Explore the product
          </a>
          <a href="#book-demo" className="transition hover:text-white">
            Book a demo
          </a>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/"
            className="flex h-10 items-center gap-1.5 rounded-full border border-[#0e1726]/12 px-3.5 text-[13px] font-semibold text-[#0e1726]/80 transition hover:border-[#0e1726]/25 hover:text-[#0e1726] dark:border-white/12 dark:text-white/80 dark:hover:border-white/25 dark:hover:text-white"
          >
            <ArrowLeft className="size-4" aria-hidden />
            <span className="hidden sm:inline">Back to Version 1</span>
            <span className="sm:hidden">V1</span>
          </Link>
          <a href="#book-demo" className="hidden h-10 items-center rounded-full bg-[#0b1221] px-4 text-[13px] font-semibold text-white transition hover:bg-[#0b1221]/90 sm:flex dark:bg-white dark:text-[#05080f] dark:hover:bg-white/90">
            Book a demo
          </a>
        </div>
      </div>
    </header>
  );
}

export function V2Hero() {
  const reduced = useReducedMotion();
  return (
    <section className="relative isolate overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 overflow-hidden">
          <Image src="/v2/welcome-banner.jpg" alt="" fill priority sizes="100vw" className="v2-kenburns object-cover object-[70%_50%] opacity-[0.14] dark:opacity-35" />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgb(57_120_246/0.16),transparent_70%),linear-gradient(180deg,rgb(246_248_252/0.55)_0%,#f6f8fc_85%)] dark:bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgb(57_120_246/0.25),transparent_70%),linear-gradient(180deg,rgb(5_8_15/0.55)_0%,#05080f_85%)]" />
        <div className="v2-grid absolute inset-0" />
        <div className="v2-grain" />
      </div>

      <div className="mx-auto max-w-5xl px-5 text-center sm:px-8">
        <motion.p
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="mx-auto inline-flex items-center gap-2 rounded-full border border-[#0e1726]/10 bg-white/70 px-3.5 py-1.5 text-[12.5px] font-semibold text-[#0e1726]/75 dark:border-white/10 dark:bg-white/[0.04] dark:text-white/75"
        >
          <span className="size-1.5 rounded-full bg-[#34d399]" /> The AI receptionist for auto repair shops
        </motion.p>
        <motion.h1
          initial={reduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.08, ease: EASE }}
          className="mx-auto mt-6 max-w-4xl font-display text-[2.35rem] leading-[1.05] font-semibold tracking-[-0.035em] text-balance text-[#0b1221] sm:text-[3.6rem] dark:text-white lg:text-[4.3rem]"
        >
          See how BayBookedAI turns missed calls into{" "}
          <span className="bg-[linear-gradient(100deg,#2f6fed,#3978f6_45%,#7c5cff)] bg-clip-text text-transparent dark:bg-[linear-gradient(100deg,#9cbcff,#3978f6_45%,#a78bfa)]">booked appointments.</span>
        </motion.h1>
        <motion.p
          initial={reduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.16, ease: EASE }}
          className="mx-auto mt-6 max-w-2xl text-[16px] leading-relaxed text-[#0e1726]/65 sm:text-[18px] dark:text-white/65"
        >
          It&apos;s 6:42 PM and the shop is closed. Watch what happens when Mike calls.
        </motion.p>
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.24, ease: EASE }}
          className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <a
            href="#film"
            className="group flex h-12 items-center gap-2.5 rounded-full bg-[#0b1221] pr-5 pl-2 text-[15px] font-semibold text-white shadow-[0_20px_50px_-15px_rgb(57_120_246/0.7)] transition hover:bg-[#0b1221]/90 dark:bg-white dark:text-[#05080f] dark:hover:bg-white/90"
          >
            <span className="grid size-8 place-items-center rounded-full bg-[#3978f6] text-white">
              <Play className="ml-0.5 size-3.5 fill-current" aria-hidden />
            </span>
            Watch the film
          </a>
          <a href="#explore" className="group flex h-12 items-center gap-2 rounded-full border border-[#0e1726]/15 bg-white/60 px-5 text-[15px] font-semibold text-[#0b1221] transition hover:border-[#0e1726]/30 dark:border-white/15 dark:bg-transparent dark:text-white dark:hover:border-white/30 dark:hover:bg-white/[0.04]">
            Explore the product <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
          </a>
        </motion.div>

      </div>

      {/* The "After hours" film */}
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 40, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1.1, delay: 0.35, ease: EASE }}
        id="film"
        className="relative mx-auto mt-14 max-w-[1180px] scroll-mt-20 px-5 sm:mt-16 sm:px-8"
      >
        <div className="pointer-events-none absolute -inset-x-10 -top-10 bottom-20 -z-10 rounded-[3rem] bg-[radial-gradient(ellipse_at_center,rgb(57_120_246/0.22),transparent_65%)] blur-2xl" aria-hidden />
        <AfterHoursFilm />
      </motion.div>
    </section>
  );
}

export function SectionHead({ eyebrow, title, body }: { eyebrow: string; title: string; body: string }) {
  return (
    <motion.div
      className="mx-auto max-w-3xl text-center"
      initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.8, ease: EASE }}
    >
      <p className="font-mono text-[12px] tracking-[0.22em] text-[#2f6fed] uppercase dark:text-[#7aa5ff]">{eyebrow}</p>
      <h2 className="mt-3 font-display text-[2rem] leading-[1.1] font-semibold tracking-[-0.03em] text-balance text-[#0b1221] sm:text-[2.8rem] dark:text-white">{title}</h2>
      <p className="mx-auto mt-4 max-w-2xl text-[15.5px] leading-relaxed text-[#0e1726]/60 sm:text-[17px] dark:text-white/60">{body}</p>
    </motion.div>
  );
}

export function V2Cta() {
  return (
    <section id="book-demo" className="relative px-5 py-24 sm:px-8 sm:py-32">
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.9, ease: EASE }}
        className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-white/10 bg-[linear-gradient(140deg,#0e1d3d,#0a1226_55%,#1a1640)] px-6 py-14 text-center sm:px-12 sm:py-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_50%_0%,rgb(57_120_246/0.35),transparent_70%)]" aria-hidden />
        <div className="v2-grain" />
        <div className="relative">
          <h2 className="mx-auto max-w-3xl font-display text-[2rem] leading-[1.1] font-semibold tracking-[-0.03em] text-balance text-white sm:text-[3rem]">
            Never send another customer to voicemail.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[16px] leading-relaxed text-white/65">
            See BayBookedAI on your own shop&apos;s calls. Setup takes minutes — your number, your hours, your services.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/#book-demo" className="flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[15px] font-semibold text-[#05080f] transition hover:bg-white/90">
              Book a demo <ArrowRight className="size-4" aria-hidden />
            </Link>
            <a href="#story" className="flex h-12 items-center rounded-full border border-white/15 px-6 text-[15px] font-semibold text-white transition hover:bg-white/[0.05]">
              Watch the story again
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

export function V2Footer() {
  return (
    <footer className="border-t border-[#0e1726]/[0.06] px-5 py-10 sm:px-8 dark:border-white/[0.06]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-[13px] text-[#0e1726]/50 sm:flex-row dark:text-white/45">
        <ThemedLogo size={26} className="text-[15px]" />
        <p className="text-center">All names, phone numbers, emails and calls on this page are fictional demo data. Nothing is sent or booked.</p>
        <Link href="/" className="font-semibold text-[#0e1726]/70 hover:text-[#0e1726] dark:text-white/70 dark:hover:text-white">
          Version 1 →
        </Link>
      </div>
    </footer>
  );
}
