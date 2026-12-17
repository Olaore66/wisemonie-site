"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

// The plan written on the 1st never changes. The bank balance keeps moving.
// Same ₦200,000 month as the rest of the site, ₦61,000 left on day 30.
const START = 200000;
const END = 61000;
const DAYS = 30;
const RUN = 6500;
const HOLD = 3500;
const lines = [
  ["Rent", "80,000"],
  ["Tithe", "20,000"],
  ["Family", "20,000"],
  ["Debt", "20,000"],
  ["To live on", "60,000"]
];
const naira = (value) => `₦${(Math.round(value / 100) * 100).toLocaleString("en-NG")}`;

export default function PlanVsBank() {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.5 });
  const reduce = useReducedMotion();
  const [day, setDay] = useState(DAYS);

  useEffect(() => {
    if (!inView || reduce) return undefined;
    let frame;
    let start;
    const tick = (now) => {
      start ??= now;
      const t = (now - start) % (RUN + HOLD);
      setDay(Math.min(DAYS, 1 + Math.floor((t / RUN) * DAYS)));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduce]);

  const balance = START - ((START - END) * (day - 1)) / (DAYS - 1);

  return (
    <figure
      ref={ref}
      className="pvb"
      aria-label="A plan written on the 1st: rent ₦80,000, tithe, family and debt ₦20,000 each, ₦60,000 to live on. It is never edited again, while the bank balance falls from ₦200,000 to ₦61,000 by day 30."
    >
      <div className="pvb__note" aria-hidden="true">
        <span className="pvb__head">My plan</span>
        <ul>
          {lines.map(([label, amount]) => (
            <li key={label}>
              <span>{label}</span>
              <span>{amount}</span>
            </li>
          ))}
        </ul>
        <span className="pvb__edited">Last edited: the 1st</span>
      </div>
      <div className="pvb__bank" aria-hidden="true">
        <span className="pvb__head">Bank app · Day {day}</span>
        <strong>{naira(balance)}</strong>
        <span className="pvb__bar">
          <span style={{ width: `${(balance / START) * 100}%` }} />
        </span>
      </div>
    </figure>
  );
}
