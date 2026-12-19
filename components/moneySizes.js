"use client";

import { useEffect, useState } from "react";

// The site never ties its story to one income. The same month plays out at
// small, middle and big money: the shares stay the same, only the size moves.
// Every amount is a share of what came in, so any size works here.
export const SIZES = [60000, 500000, 2000000];
export const SHARE = { rent: 0.4, tithe: 0.1, family: 0.1, debt: 0.1, left: 0.3, end: 0.305 };

export const naira = (value) => `₦${(Math.round(value / 100) * 100).toLocaleString("en-NG")}`;
export const short = (n) =>
  n >= 1000000 ? `₦${Number((n / 1000000).toFixed(1))}M` : `₦${Math.round(n / 1000)}K`;

/**
 * Runs a month from day 1 to `days`, holds on the last day, then starts again
 * at the next size of money. Still and reduced motion show the finished month.
 */
export function useMonthLoop({ playing, run, hold, days = 30, first = 0 }) {
  const [state, setState] = useState({ day: days, size: first });

  useEffect(() => {
    if (!playing) return undefined;
    let frame;
    let start;
    const tick = (now) => {
      start ??= now;
      const gone = now - start;
      const t = gone % (run + hold);
      const size = (first + Math.floor(gone / (run + hold))) % SIZES.length;
      setState({ day: Math.min(days, (t / run) * days), size });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, run, hold, days, first]);

  return { day: state.day, whole: Math.min(days, 1 + Math.floor(state.day)), money: SIZES[state.size] };
}
