"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "motion/react";
import {
  ArrowRight,
  BadgeCheck,
  ChevronDown,
  ChevronRight,
  Layers,
  Mail,
  MessageCircle,
  Sparkles,
  Waypoints,
  X,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { CTA_LINKS, NAV_LINKS, RESOURCE_LINKS } from "@/content/site";
import { cn } from "@/lib/cn";

const EASE = [0.16, 1, 0.3, 1] as const;

const DRAWER_ITEMS: { href: string; label: string; icon: LucideIcon; badge?: string }[] = [
  { href: NAV_LINKS[0].href, label: "How It Works", icon: Waypoints },
  { href: NAV_LINKS[1].href, label: "Features", icon: Layers },
  { href: NAV_LINKS[2].href, label: "Pricing", icon: BadgeCheck },
  { href: RESOURCE_LINKS[0].href, label: "FAQ", icon: MessageCircle },
  { href: RESOURCE_LINKS[1].href, label: "Contact", icon: Mail },
  { href: RESOURCE_LINKS[2].href, label: "AI demo", icon: Sparkles, badge: "New" },
];

/** Animated hamburger ↔ close icon. */
function MenuIcon({ open }: { open: boolean }) {
  return (
    <span className="relative block h-3.5 w-5" aria-hidden>
      <span
        className={cn(
          "absolute left-0 h-[2px] w-5 rounded-full bg-current transition-all duration-300",
          open ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0",
        )}
      />
      <span
        className={cn(
          "absolute top-1/2 left-0 h-[2px] w-5 -translate-y-1/2 rounded-full bg-current transition-opacity duration-200",
          open ? "opacity-0" : "opacity-100",
        )}
      />
      <span
        className={cn(
          "absolute left-0 h-[2px] w-5 rounded-full bg-current transition-all duration-300",
          open ? "top-1/2 -translate-y-1/2 -rotate-45" : "bottom-0",
        )}
      />
    </span>
  );
}

export function Navbar() {
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [resources, setResources] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useMotionValueEvent(scrollY, "change", (y) => {
    const next = y > 12;
    setScrolled((prev) => (prev === next ? prev : next));
  });

  // Drawer: lock scroll, Escape to close, move focus in/out
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    const id = window.setTimeout(() => closeRef.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const toggle = toggleRef.current;
    return () => {
      window.clearTimeout(id);
      html.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      toggle?.focus();
    };
  }, [open]);

  // Close the drawer if the screen grows to desktop size
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">
        {/* Reading progress */}
        <motion.div
          style={{ scaleX: progress }}
          className="absolute inset-x-0 top-0 h-[2px] origin-left bg-[linear-gradient(90deg,#6b5cff,#2f6fed,#0ea5e9)]"
          aria-hidden
        />

        <div className="px-3 pt-3 sm:px-5 sm:pt-4">
          <div
            className={cn(
              "mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 rounded-full border pr-2 pl-4 transition-[background-color,border-color,box-shadow] duration-500 sm:pl-5 2xl:max-w-[88rem]",
              scrolled
                ? "border-line/80 bg-surface/85 shadow-[0_10px_30px_-14px_rgb(16_24_40/0.25)] backdrop-blur-md"
                : "border-transparent bg-transparent",
            )}
          >
            <a href="#top" aria-label="BayBookedAI home" className="shrink-0">
              <Logo size={34} className="text-[1.05rem] sm:text-lg" />
            </a>

            <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
              {NAV_LINKS.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  className="rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-ink-900/[0.04] hover:text-ink-900"
                >
                  {l.label}
                </a>
              ))}

              <div
                className="relative"
                onMouseEnter={() => setResources(true)}
                onMouseLeave={() => setResources(false)}
              >
                <button
                  type="button"
                  className="inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-ink-900/[0.04] hover:text-ink-900"
                  aria-expanded={resources}
                  aria-haspopup="menu"
                  onClick={() => setResources((v) => !v)}
                >
                  Resources
                  <ChevronDown
                    className={cn("size-3.5 transition-transform duration-300", resources && "rotate-180")}
                    aria-hidden
                  />
                </button>
                <AnimatePresence>
                  {resources ? (
                    <motion.div
                      role="menu"
                      initial={{ opacity: 0, x: "-50%", y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, x: "-50%", y: 0, scale: 1 }}
                      exit={{ opacity: 0, x: "-50%", y: 6, scale: 0.98 }}
                      transition={{ duration: 0.22, ease: EASE }}
                      className="absolute top-full left-1/2 w-64 pt-3"
                    >
                      <div className="card rounded-2xl p-2">
                        {RESOURCE_LINKS.map((l) => (
                          <a
                            key={l.label}
                            href={l.href}
                            role="menuitem"
                            className="flex items-center justify-between rounded-xl px-3 py-2.5 transition-colors hover:bg-canvas"
                          >
                            <span>
                              <span className="block text-sm font-semibold text-ink-900">{l.label}</span>
                              <span className="block text-xs text-slate-500">{l.hint}</span>
                            </span>
                            {"badge" in l ? (
                              <span className="rounded-full bg-[linear-gradient(100deg,#6b5cff,#2f6fed)] px-2 py-0.5 text-[0.6rem] font-bold tracking-wider text-white uppercase">
                                {l.badge}
                              </span>
                            ) : null}
                          </a>
                        ))}
                        <Link
                          href="/v2"
                          role="menuitem"
                          className="flex items-center justify-between rounded-xl px-3 py-2.5 transition-colors hover:bg-canvas xl:hidden"
                        >
                          <span>
                            <span className="block text-sm font-semibold text-ink-900">Explore Version 2</span>
                            <span className="block text-xs text-slate-500">The interactive product story</span>
                          </span>
                          <Sparkles className="size-4 text-brand-600" aria-hidden />
                        </Link>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <ThemeToggle />
              <Link
                href="/v2"
                className="hidden h-11 items-center gap-1.5 rounded-full border border-brand-100 bg-brand-50 px-4 text-sm font-semibold text-brand-600 transition-colors hover:border-brand-500/40 md:inline-flex lg:hidden xl:inline-flex"
              >
                <Sparkles className="size-4" aria-hidden />
                Explore Version 2
              </Link>
              <a
                href={CTA_LINKS.login}
                className="hidden h-11 items-center rounded-full px-4 text-sm font-semibold text-ink-900 transition-colors hover:bg-ink-900/[0.04] sm:inline-flex"
              >
                Log in
              </a>
              <a
                href={CTA_LINKS.bookDemo}
                className="hidden h-11 items-center gap-1.5 rounded-full bg-ink-950 px-5 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgb(11_18_33/0.6)] dark:bg-white dark:text-ink-950 transition-transform duration-300 hover:-translate-y-0.5 sm:inline-flex"
              >
                Book a Demo
                <ArrowRight className="size-4" aria-hidden />
              </a>
              <button
                ref={toggleRef}
                type="button"
                className="grid size-11 place-items-center rounded-full border border-line bg-surface text-ink-900 shadow-[0_1px_2px_rgb(16_24_40/0.06)] transition-colors hover:bg-canvas lg:hidden"
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
                aria-controls="mobile-drawer"
                onClick={() => setOpen((v) => !v)}
              >
                <MenuIcon open={open} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ---------- Mobile / tablet drawer ---------- */}
      <AnimatePresence>
        {open ? (
          <div className="fixed inset-0 z-[60] lg:hidden">
            <motion.button
              type="button"
              aria-label="Close menu"
              tabIndex={-1}
              className="absolute inset-0 bg-ink-950/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={() => setOpen(false)}
            />
            <motion.aside
              id="mobile-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Site menu"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38, mass: 0.9 }}
              className="absolute inset-y-0 right-0 flex h-dvh w-[86vw] max-w-[24rem] flex-col bg-surface shadow-[-24px_0_60px_-20px_rgb(16_24_40/0.35)]"
            >
              <div className="flex h-[4.5rem] shrink-0 items-center justify-between border-b border-line px-5">
                <a href="#top" onClick={() => setOpen(false)} aria-label="BayBookedAI home">
                  <Logo size={30} className="text-base" />
                </a>
                <button
                  ref={closeRef}
                  type="button"
                  className="grid size-10 place-items-center rounded-full border border-line text-slate-600 transition-colors hover:bg-canvas hover:text-ink-900"
                  aria-label="Close menu"
                  onClick={() => setOpen(false)}
                >
                  <X className="size-5" aria-hidden />
                </button>
              </div>

              <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-4" aria-label="Mobile">
                <p className="px-3 pb-2 text-[0.68rem] font-semibold tracking-[0.16em] text-slate-400 uppercase">
                  Menu
                </p>
                <ul className="flex flex-col gap-1">
                  {DRAWER_ITEMS.map((item, i) => {
                    const Icon = item.icon;
                    return (
                      <motion.li
                        key={item.label}
                        initial={{ opacity: 0, x: 28 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.08 + i * 0.045, duration: 0.5, ease: EASE }}
                      >
                        <a
                          href={item.href}
                          onClick={() => setOpen(false)}
                          className="group flex items-center gap-3.5 rounded-2xl px-3 py-3 transition-colors hover:bg-canvas"
                        >
                          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-brand-100 bg-brand-50 text-brand-500 transition-colors group-hover:bg-brand-500 group-hover:text-white">
                            <Icon className="size-[1.1rem]" strokeWidth={2} aria-hidden />
                          </span>
                          <span className="flex-1 text-[1rem] font-semibold tracking-tight text-ink-900">
                            {item.label}
                          </span>
                          {item.badge ? (
                            <span className="rounded-full bg-[linear-gradient(100deg,#6b5cff,#2f6fed)] px-2 py-0.5 text-[0.62rem] font-bold tracking-wider text-white uppercase">
                              {item.badge}
                            </span>
                          ) : null}
                          <ChevronRight
                            className="size-4 text-slate-400 transition-transform group-hover:translate-x-0.5"
                            aria-hidden
                          />
                        </a>
                      </motion.li>
                    );
                  })}
                </ul>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.5, ease: EASE }}
                  className="mx-3 mt-5 rounded-2xl border border-brand-100 bg-[linear-gradient(140deg,#eef4ff,#f5f3ff)] p-4 dark:bg-[linear-gradient(140deg,#12224a,#1b1944)]"
                >
                  <p className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                    <span className="relative flex size-2">
                      <span className="absolute inline-flex size-full rounded-full bg-mint-500 motion-safe:animate-ring" />
                      <span className="relative inline-flex size-2 rounded-full bg-mint-500" />
                    </span>
                    AI receptionist live 24/7
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Hear it answer a real call on a live demo.
                  </p>
                </motion.div>
              </nav>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45, duration: 0.5, ease: EASE }}
                className="shrink-0 space-y-2.5 border-t border-line p-5"
              >
                <a
                  href={CTA_LINKS.bookDemo}
                  onClick={() => setOpen(false)}
                  className="flex h-12 items-center justify-center gap-2 rounded-full bg-[linear-gradient(100deg,#6b5cff,#2f6fed)] text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgb(47_111_237/0.7)]"
                >
                  Book a Demo <ArrowRight className="size-4" aria-hidden />
                </a>
                <Link
                  href="/v2"
                  onClick={() => setOpen(false)}
                  className="flex h-12 items-center justify-center gap-2 rounded-full border border-brand-100 bg-brand-50 text-sm font-semibold text-brand-600"
                >
                  <Sparkles className="size-4" aria-hidden /> Explore Version 2
                </Link>
                <a
                  href={CTA_LINKS.login}
                  onClick={() => setOpen(false)}
                  className="flex h-12 items-center justify-center rounded-full border border-line text-sm font-semibold text-ink-900"
                >
                  Log in
                </a>
              </motion.div>
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
