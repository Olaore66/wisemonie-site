"use client";

import { useRef } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { SHARE, naira, useMonthLoop } from "@/components/moneySizes";

// A month as a calendar, at a different size of money each time it plays. Days
// tick by, the balance falls, and once it slips under the rent the days turn
// coral. Balances are shares of what came in.
const DAYS = 30;
const RUN = 7000;
const HOLD = 3500;
const balanceOn = (day) => 1 - ((1 - SHARE.end) * (day - 1)) / (DAYS - 1);

export default function MonthCalendar() {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.5 });
  const reduce = useReducedMotion();
  const { whole: day, money } = useMonthLoop({ playing: inView && !reduce, run: RUN, hold: HOLD, first: 2 });

  const balance = balanceOn(day);

  return (
    <figure
      ref={ref}
      className="cal"
      aria-label="A month on one balance, shown for small, middle and big money. From about the 27th it is under the rent, which is due on the 30th."
    >
      <div className="cal__top" aria-hidden="true">
        <span>Balance</span>
        <strong className={balance < SHARE.rent ? "is-short" : undefined}>{naira(balance * money)}</strong>
      </div>
      <ol className="cal__grid" aria-hidden="true">
        {Array.from({ length: DAYS }, (_, index) => {
          const d = index + 1;
          const state = d > day ? "" : balanceOn(d) < SHARE.rent ? " is-short" : " is-past";
          return (
            <li key={d} className={`cal__day${state}${d === DAYS ? " is-rent" : ""}`}>
              {d}
            </li>
          );
        })}
      </ol>
      <span className="cal__rent" aria-hidden="true">Rent {naira(SHARE.rent * money)} on the 30th</span>
    </figure>
  );
}
