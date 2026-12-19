"use client";

import { useRef } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { SHARE, naira, useMonthLoop } from "@/components/moneySizes";

// One month spent from a single balance, as shares of whatever came in.
// Family (Sat), tithe (Sun) and debt (15th) leave as planned; everyday
// spending runs a little over its share without anything saying so. The balance
// only ever looks fine, until rent is due on the 30th. Each time it plays, the
// money is a different size and the line falls the same way.
const START = 1;
const RENT = SHARE.rent;
const EVERYDAY = 0.395;
const PATTERN = [0.8, 1.3, 0.9, 1.1, 0.7, 1.4, 0.8];
const weight = Array.from({ length: 30 }, (_, i) => PATTERN[i % 7]);
const unit = EVERYDAY / weight.reduce((sum, w) => sum + w, 0);

const balances = [START];
for (let day = 1; day <= 30; day += 1) {
  let out = weight[day - 1] * unit;
  if (day % 7 === 6) out += 0.025; // Saturday: family
  if (day % 7 === 0) out += 0.025; // Sunday: tithe
  if (day === 15) out += SHARE.debt; // debt
  balances.push(balances[day - 1] - out);
}

const RUN = 9000;
const HOLD = 4200;
const W = 300;
const H = 150;
const x = (day) => (day / 30) * W;
// The axis starts at a fifth of the money so the last-day gap is big enough to see.
const FLOOR = 0.2;
const y = (amount) => H - ((amount - FLOOR) / (START - FLOOR)) * 136;
const pct = (value, of) => `${(value / of) * 100}%`;

function at(day) {
  const whole = Math.floor(day);
  if (whole >= 30) return balances[30];
  return balances[whole] + (balances[whole + 1] - balances[whole]) * (day - whole);
}

function line(upTo) {
  const points = [];
  for (let day = 0; day <= Math.floor(upTo); day += 1) points.push([x(day), y(balances[day])]);
  if (upTo % 1) points.push([x(upTo), y(at(upTo))]);
  return points.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(2)} ${py.toFixed(2)}`).join(" ");
}

export default function MonthDrain() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const seen = useInView(ref, { amount: 0.5 });
  const { day, money } = useMonthLoop({ playing: seen && !reduce, run: RUN, hold: HOLD });

  const now = at(day);
  const path = line(day);
  const end = day >= 30;
  const day18 = balances[18];

  return (
    <figure
      className={`drain${end ? " is-end" : ""}`}
      ref={ref}
      aria-label="A month spent from one balance, shown for small, middle and big money. On day 18 it still looks fine. On day 30, when rent is due, it has less than the rent, whatever the amount."
    >
      <div className="drain__read" aria-hidden="true">
        <span className="drain__day">Day {Math.max(1, Math.ceil(day))}</span>
        <span className="drain__bal">
          <small>Balance</small>
          {naira(now * money)}
        </span>
      </div>

      <div className="drain__chart" aria-hidden="true">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
          <defs>
            <linearGradient id="drain-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#68e570" stopOpacity="0.35" />
              <stop offset="1" stopColor="#68e570" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${path} L${x(day).toFixed(2)} ${H} L0 ${H} Z`} fill="url(#drain-fill)" />
          <path d={`M0 ${y(RENT)} H${W}`} className="drain__rent" />
          <path d={path} className="drain__line" />
          <path d={`M${W} ${y(balances[30])} V${y(RENT)}`} className="drain__gap" />
        </svg>

        <span className="drain__rent-label" style={{ top: pct(y(RENT), H) }}>
          Rent <strong>{naira(RENT * money)}</strong> due on the 30th
        </span>

        <span
          className={`drain__note${day >= 18 ? " is-on" : ""}`}
          style={{ left: pct(x(18), W), top: pct(y(day18), H) }}
        >
          Day 18: {naira(day18 * money)}
        </span>

        <span className="drain__dot" style={{ left: pct(x(day), W), top: pct(y(now), H) }} />
      </div>

      <div className="drain__axis" aria-hidden="true">
        <span>Money comes in</span>
        <span>Rent day</span>
      </div>
    </figure>
  );
}
