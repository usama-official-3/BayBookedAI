"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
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
  return (
    <section id="film" className="relative h-[100svh] min-h-[560px] bg-[#050b18] pt-16" aria-label="BayBookedAI film">
      <h1 className="sr-only">See how BayBookedAI turns missed calls into booked appointments.</h1>
      <AfterHoursFilm />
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
        className="relative mx-auto max-w-[76rem] overflow-hidden rounded-[2rem] border border-white/10 bg-[linear-gradient(140deg,#0e1d3d,#0a1226_55%,#1a1640)] px-6 py-14 text-center sm:px-12 sm:py-20">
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
      <div className="mx-auto flex max-w-[76rem] flex-col items-center justify-between gap-4 text-[13px] text-[#0e1726]/50 sm:flex-row dark:text-white/45">
        <ThemedLogo size={26} className="text-[15px]" />
        <p className="text-center">All names, phone numbers, emails and calls on this page are fictional demo data. Nothing is sent or booked.</p>
        <Link href="/" className="font-semibold text-[#0e1726]/70 hover:text-[#0e1726] dark:text-white/70 dark:hover:text-white">
          Version 1 →
        </Link>
      </div>
    </footer>
  );
}
