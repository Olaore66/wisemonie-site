"use client";

import { useRef } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { SHARE, naira, useMonthLoop } from "@/components/moneySizes";

// The plan written on the 1st never changes. The bank balance keeps moving.
// Each time it plays, the money is a different size and it goes the same way.
const DAYS = 30;
const RUN = 6500;
const HOLD = 3500;
const lines = [
  ["Rent", SHARE.rent],
  ["Tithe", SHARE.tithe],
  ["Family", SHARE.family],
  ["Debt", SHARE.debt],
  ["To live on", SHARE.left]
];

export default function PlanVsBank() {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.5 });
  const reduce = useReducedMotion();
  const { whole: day, money } = useMonthLoop({ playing: inView && !reduce, run: RUN, hold: HOLD, first: 1 });

  const balance = 1 - ((1 - SHARE.end) * (day - 1)) / (DAYS - 1);

  return (
    <figure
      ref={ref}
      className="pvb"
      aria-label="A plan written on the 1st for rent, tithe, family, debt and money to live on, shown for small, middle and big money. It is never edited again, while the bank balance falls all month."
    >
      <div className="pvb__note" aria-hidden="true">
        <span className="pvb__head">My plan</span>
        <ul>
          {lines.map(([label, share]) => (
            <li key={label}>
              <span>{label}</span>
              <span>{naira(share * money).slice(1)}</span>
            </li>
          ))}
        </ul>
        <span className="pvb__edited">Last edited: the 1st</span>
      </div>
      <div className="pvb__bank" aria-hidden="true">
        <span className="pvb__head">Bank app · Day {day}</span>
        <strong>{naira(balance * money)}</strong>
        <span className="pvb__bar">
          <span style={{ width: `${balance * 100}%` }} />
        </span>
      </div>
    </figure>
  );
}
