"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

// One month of the site's ₦200,000 spent from a single balance. Family (Sat),
// tithe (Sun) and debt (15th) leave as planned; everyday spending runs a little
// over its ₦60,000 without anything saying so. The balance only ever looks
// fine, until rent is due on the 30th. Nothing here names the problem: the
// visitor watches the line slip under the rent mark and sees the gap.
const START = 200000;
const RENT = 80000;
const EVERYDAY = 79000;
const PATTERN = [0.8, 1.3, 0.9, 1.1, 0.7, 1.4, 0.8];
const weight = Array.from({ length: 30 }, (_, i) => PATTERN[i % 7]);
const unit = EVERYDAY / weight.reduce((sum, w) => sum + w, 0);

const balances = [START];
for (let day = 1; day <= 30; day += 1) {
  let out = weight[day - 1] * unit;
  if (day % 7 === 6) out += 5000; // Saturday: family
  if (day % 7 === 0) out += 5000; // Sunday: tithe
  if (day === 15) out += 20000; // debt
  balances.push(balances[day - 1] - out);
}

const RUN = 9000;
const HOLD = 4200;
const W = 300;
const H = 150;
const x = (day) => (day / 30) * W;
// The axis starts at ₦40,000 so the last-day gap is big enough to see.
const FLOOR = 40000;
const y = (amount) => H - ((amount - FLOOR) / (START - FLOOR)) * 136;
const pct = (value, of) => `${(value / of) * 100}%`;
const naira = (amount) => `₦${(Math.round(amount / 100) * 100).toLocaleString("en-NG")}`;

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
  const [day, setDay] = useState(30);

  useEffect(() => {
    if (reduce || !seen) return undefined;
    let frame;
    let start;
    const tick = (now) => {
      start ??= now;
      const t = (now - start) % (RUN + HOLD);
      setDay(Math.min(30, (t / RUN) * 30));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [seen, reduce]);

  const now = at(day);
  const path = line(day);
  const end = day >= 30;
  const day18 = balances[18];

  return (
    <figure
      className={`drain${end ? " is-end" : ""}`}
      ref={ref}
      aria-label={`A month spent from one ₦200,000 balance. On day 18 it still shows ${naira(day18)}. On day 30, when rent of ₦80,000 is due, it shows ${naira(balances[30])}.`}
    >
      <div className="drain__read" aria-hidden="true">
        <span className="drain__day">Day {Math.max(1, Math.ceil(day))}</span>
        <span className="drain__bal">
          <small>Balance</small>
          {naira(now)}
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
          Rent <strong>₦80,000</strong> due on the 30th
        </span>

        <span
          className={`drain__note${day >= 18 ? " is-on" : ""}`}
          style={{ left: pct(x(18), W), top: pct(y(day18), H) }}
        >
          Day 18: {naira(day18)}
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
