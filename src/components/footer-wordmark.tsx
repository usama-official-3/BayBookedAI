"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

const WORD = "BayBookedAI";
const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Oversized footer wordmark. An SVG with textLength, so it always fits the
 * container exactly at any screen width. When it scrolls into view the letter
 * outlines draw in, the fill fades up, and a soft light sweeps across it.
 */
export function FooterWordmark() {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduce = useReducedMotion();
  const show = inView || !!reduce;

  const textProps = {
    x: 2,
    y: 134,
    textLength: 996,
    lengthAdjust: "spacingAndGlyphs" as const,
    fontSize: 168,
    fontWeight: 800,
    className: "font-display",
  };

  return (
    <svg
      ref={ref}
      viewBox="0 0 1000 174"
      className="block h-auto w-full select-none"
      aria-hidden
      focusable="false"
    >
      <defs>
        <linearGradient id="wm-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: "var(--wm-a)" }} />
          <stop offset="70%" style={{ stopColor: "var(--wm-b)" }} />
          <stop offset="100%" style={{ stopColor: "var(--wm-c)" }} />
        </linearGradient>
        <linearGradient id="wm-stroke" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6b5cff" />
          <stop offset="50%" stopColor="#2f6fed" />
          <stop offset="100%" stopColor="#0ea5e9" />
        </linearGradient>
        <linearGradient id="wm-shine" gradientUnits="userSpaceOnUse" x1="-260" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor="#2f6fed" stopOpacity="0" />
          <stop offset="50%" stopColor="#6b8cff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#2f6fed" stopOpacity="0" />
          {!reduce && (
            <animateTransform
              attributeName="gradientTransform"
              type="translate"
              values="0 0; 1520 0; 1520 0"
              keyTimes="0; 0.55; 1"
              dur="7s"
              begin="2.4s"
              repeatCount="indefinite"
            />
          )}
        </linearGradient>
        <linearGradient id="wm-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="55%" stopColor="#fff" stopOpacity="1" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0.15" />
        </linearGradient>
        <mask id="wm-mask">
          <rect width="1000" height="174" fill="url(#wm-fade)" />
        </mask>
      </defs>

      <g mask="url(#wm-mask)">
        {/* fill */}
        <motion.text
          {...textProps}
          fill="url(#wm-fill)"
          initial={reduce ? false : { opacity: 0 }}
          animate={show ? { opacity: 1 } : undefined}
          transition={{ duration: 1.4, delay: 0.9, ease: EASE }}
        >
          {WORD}
        </motion.text>
        {/* outline that draws itself */}
        <motion.text
          {...textProps}
          fill="none"
          stroke="url(#wm-stroke)"
          strokeWidth={1}
          strokeDasharray="900"
          initial={reduce ? false : { strokeDashoffset: 900, opacity: 0.9 }}
          animate={show ? { strokeDashoffset: 0, opacity: 0 } : undefined}
          transition={{ strokeDashoffset: { duration: 2.4, ease: EASE }, opacity: { duration: 1, delay: 2.2 } }}
        >
          {WORD}
        </motion.text>
        {/* travelling light */}
        <text {...textProps} fill="url(#wm-shine)">
          {WORD}
        </text>
      </g>
    </svg>
  );
}
