"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

/**
 * Drives the scripted demo call in the hero.
 *
 * phase 0  ringing
 * phase 1  answered + AI greeting          (transcript msg 1)
 * phase 2  caller: check engine light      (msg 2)
 * phase 3  AI asks for vehicle             (msg 3)
 * phase 4  caller gives vehicle → captured (msg 4)
 * phase 5  AI offers a slot                (msg 5)
 * phase 6  caller accepts → booked         (msg 6)
 * phase 7  confirmation text + email sent
 * phase 8  call wrapped up, then loop
 */
const PHASE_MS = [2200, 2100, 2000, 2300, 2100, 2500, 2000, 2600, 3200];
export const LAST_PHASE = PHASE_MS.length - 1;

export function useCallTimeline(running: boolean) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState(0);
  const [seconds, setSeconds] = useState(0);

  const shown = reduce ? LAST_PHASE - 1 : phase;
  const live = shown >= 1 && shown < LAST_PHASE;

  // Advance through phases (paused while off-screen)
  useEffect(() => {
    if (reduce || !running) return;
    const id = window.setTimeout(() => {
      if (phase >= LAST_PHASE) {
        setSeconds(0);
        setPhase(0);
      } else {
        setPhase(phase + 1);
      }
    }, PHASE_MS[phase]);
    return () => window.clearTimeout(id);
  }, [phase, running, reduce]);

  // Live call timer, only ticks while the call is connected
  useEffect(() => {
    if (reduce || !running || !live) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [running, reduce, live]);

  const secs = reduce ? 47 : seconds;
  const mm = String(Math.floor(secs / 60)).padStart(2, "0");
  const ss = String(secs % 60).padStart(2, "0");

  return {
    phase: shown,
    ringing: shown === 0,
    inCall: live,
    messagesShown: Math.min(shown, 6),
    vehicleCaptured: shown >= 4,
    booked: shown >= 6,
    confirmed: shown >= 7,
    ended: shown === LAST_PHASE,
    /** How many of the 4 CALL_STEPS are done */
    stepsDone: shown >= 7 ? 4 : shown >= 6 ? 3 : shown >= 4 ? 2 : shown >= 1 ? 1 : 0,
    timer: `${mm}:${ss}`,
  };
}
