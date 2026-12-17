"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import Icon from "@/components/Icon";

// The same month as the home page: ₦200,000 in, ₦61,000 left on the 30th,
// rent ₦80,000 due. Shown as a plain account screen, never explained.
const START = 200000;
const END = 61000;
const RENT = 80000;
const DAYS = 30;
const RUN = 6000;
const HOLD = 3800;
const debits = [
  { day: 2, what: "Transport", amount: "₦1,500" },
  { day: 6, what: "Family", amount: "₦5,000" },
  { day: 9, what: "Data", amount: "₦2,000" },
  { day: 15, what: "Debt", amount: "₦20,000" },
  { day: 19, what: "Aso ebi", amount: "₦12,000" },
  { day: 24, what: "Lunch", amount: "₦1,500" },
  { day: 28, what: "Transport", amount: "₦1,500" }
];
const naira = (value) => `₦${(Math.round(value / 100) * 100).toLocaleString("en-NG")}`;

export function TrustStay() {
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
  const short = balance < RENT;
  const recent = debits.filter((item) => item.day <= day).slice(-3).reverse();

  return (
    <figure
      ref={ref}
      className={`stay${short ? " is-short" : ""}`}
      aria-label="One account through the month: ₦200,000 on day 1, ₦61,000 on day 30, with rent of ₦80,000 due on the 30th."
    >
      <div className="stay__phone" aria-hidden="true">
        <div className="stay__top">
          <span>Main account</span>
          <span>Day {day}</span>
        </div>
        <strong className="stay__bal">{naira(balance)}</strong>
        <ul className="stay__list">
          {recent.map((item) => (
            <li key={`${item.day}-${item.what}`}>
              <span>{item.what}</span>
              <span>−{item.amount}</span>
            </li>
          ))}
        </ul>
        <div className="stay__rent">
          <Icon name="home" />
          <span>Rent ₦80,000 · due on the 30th</span>
        </div>
      </div>
    </figure>
  );
}

const layers = [
  {
    key: "you",
    who: "You",
    does: "Set every lock and opening time. Change the plan any time.",
    icon: "toggle_on"
  },
  {
    key: "app",
    who: "Wisemonie",
    does: "Keeps the plan: envelopes, locks and opening times. Not a bank.",
    icon: "lock"
  },
  {
    key: "bank",
    who: "Rubies Microfinance Bank",
    does: "Holds the money. Licensed and regulated by the Central Bank of Nigeria.",
    icon: "account_balance"
  }
];

export function TrustLayers() {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.4, once: true });

  return (
    <ol ref={ref} className={`layers${inView ? " is-playing" : ""}`}>
      {layers.map((layer, index) => (
        <li key={layer.key} className={`layers__row layers__row--${layer.key}`} style={{ "--i": index }}>
          <Icon name={layer.icon} className="layers__icon" />
          <div>
            <h3>{layer.who}</h3>
            <p>{layer.does}</p>
          </div>
        </li>
      ))}
      <span className="layers__coin" aria-hidden="true">₦</span>
    </ol>
  );
}
