"use client";

import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/** White card with soft shadow, lift on hover and a faint cursor-follow light (desktop). */
export function SpotlightCard({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
    el.style.setProperty("--spot", "1");
  }
  function onLeave(e: React.PointerEvent<HTMLDivElement>) {
    e.currentTarget.style.setProperty("--spot", "0");
  }

  return (
    <div
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn(
        "spotlight card overflow-hidden rounded-[1.5rem] transition-[transform,box-shadow] duration-500 ease-out hover:-translate-y-1 hover:shadow-[var(--shadow-float)]",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
