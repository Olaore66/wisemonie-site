"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

// The site's ₦200,000 month as a calendar. Days tick by, the balance falls,
// and from the day it slips under the ₦80,000 rent the days turn coral.
const START = 200000;
const END = 61000;
const RENT = 80000;
const DAYS = 30;
const RUN = 7000;
const HOLD = 3500;
const balanceOn = (day) => START - ((START - END) * (day - 1)) / (DAYS - 1);
const naira = (value) => `₦${(Math.round(value / 100) * 100).toLocaleString("en-NG")}`;

export default function MonthCalendar() {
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

  const balance = balanceOn(day);

  return (
    <figure
      ref={ref}
      className="cal"
      aria-label="A month on one balance: ₦200,000 on the 1st, under the ₦80,000 rent from about the 25th, ₦61,000 on the 30th."
    >
      <div className="cal__top" aria-hidden="true">
        <span>Balance</span>
        <strong className={balance < RENT ? "is-short" : undefined}>{naira(balance)}</strong>
      </div>
      <ol className="cal__grid" aria-hidden="true">
        {Array.from({ length: DAYS }, (_, index) => {
          const d = index + 1;
          const state = d > day ? "" : balanceOn(d) < RENT ? " is-short" : " is-past";
          return (
            <li key={d} className={`cal__day${state}${d === DAYS ? " is-rent" : ""}`}>
              {d}
            </li>
          );
        })}
      </ol>
      <span className="cal__rent" aria-hidden="true">Rent ₦80,000 on the 30th</span>
    </figure>
  );
}
