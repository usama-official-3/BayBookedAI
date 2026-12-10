import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Reveal } from "./reveal";

/** Eyebrow pill used above section titles. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3.5 py-1.5 text-[0.72rem] font-semibold tracking-[0.12em] text-brand-600 uppercase",
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-brand-500" />
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  body,
  align = "center",
  id,
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  body?: ReactNode;
  align?: "center" | "left";
  id?: string;
  className?: string;
}) {
  return (
    <Reveal
      className={cn(
        "flex flex-col gap-4",
        align === "center" ? "mx-auto items-center text-center" : "items-start text-left",
        className,
      )}
    >
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <h2
        id={id}
        className="max-w-3xl font-display text-[2rem] leading-[1.1] font-bold tracking-[-0.035em] text-balance text-ink-900 sm:text-[2.5rem] lg:text-[3rem]"
      >
        {title}
      </h2>
      {body ? (
        <p className="max-w-xl text-base leading-relaxed text-pretty text-slate-600 sm:text-lg">{body}</p>
      ) : null}
    </Reveal>
  );
}
