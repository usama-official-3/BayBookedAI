import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type ButtonProps = {
  href: string;
  children: ReactNode;
  className?: string;
  size?: "md" | "lg";
  onClick?: () => void;
};

/** Primary CTA: brand gradient, soft glow, light sheen sweep, lift on hover. */
export function PrimaryButton({ href, children, className, size = "md", onClick }: ButtonProps) {
  return (
    <a
      href={href}
      onClick={onClick}
      className={cn(
        "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full font-semibold whitespace-nowrap text-white",
        "bg-[linear-gradient(100deg,#6b5cff_0%,#2f6fed_55%,#0ea5e9_120%)]",
        "shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_10px_30px_-8px_rgb(47_111_237/0.6)]",
        "transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_16px_40px_-8px_rgb(107_92_255/0.65)] active:translate-y-0",
        size === "lg" ? "h-14 px-8 text-base" : "h-11 px-5 text-sm",
        className,
      )}
    >
      <span
        className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent motion-safe:animate-sheen"
        aria-hidden
      />
      <span className="relative inline-flex items-center gap-2">{children}</span>
    </a>
  );
}

/** Secondary button: white with hairline border. */
export function SecondaryButton({ href, children, className, size = "md", onClick }: ButtonProps) {
  return (
    <a
      href={href}
      onClick={onClick}
      className={cn(
        "group inline-flex items-center justify-center gap-3 rounded-full border border-line bg-surface font-semibold whitespace-nowrap text-ink-900",
        "shadow-[0_1px_2px_rgb(16_24_40/0.05)] transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-[0_10px_24px_-12px_rgb(16_24_40/0.25)]",
        size === "lg" ? "h-14 px-7 text-base" : "h-11 px-5 text-sm",
        className,
      )}
    >
      {children}
    </a>
  );
}
