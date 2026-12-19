"use client";

import { useRef } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { SHARE, naira, useMonthLoop } from "@/components/moneySizes";
import Icon from "@/components/Icon";

// A month on one plain account screen, never explained. Each time it plays,
// the money is a different size. Debits are shares of what came in.
const DAYS = 30;
const RUN = 6000;
const HOLD = 3800;
const debits = [
  { day: 2, what: "Transport", share: 0.0075 },
  { day: 6, what: "Family", share: 0.025 },
  { day: 9, what: "Data", share: 0.01 },
  { day: 15, what: "Debt", share: SHARE.debt },
  { day: 19, what: "Aso ebi", share: 0.06 },
  { day: 24, what: "Lunch", share: 0.0075 },
  { day: 28, what: "Transport", share: 0.0075 }
];

export function TrustStay() {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.5 });
  const reduce = useReducedMotion();
  const { whole: day, money } = useMonthLoop({ playing: inView && !reduce, run: RUN, hold: HOLD, first: 0 });

  const balance = 1 - ((1 - SHARE.end) * (day - 1)) / (DAYS - 1);
  const short = balance < SHARE.rent;
  const recent = debits.filter((item) => item.day <= day).slice(-3).reverse();

  return (
    <figure
      ref={ref}
      className={`stay${short ? " is-short" : ""}`}
      aria-label="One account through the month, shown for small, middle and big money. By day 30, when rent is due, it has less than the rent."
    >
      <div className="stay__phone" aria-hidden="true">
        <div className="stay__top">
          <span>Main account</span>
          <span>Day {day}</span>
        </div>
        <strong className="stay__bal">{naira(balance * money)}</strong>
        <ul className="stay__list">
          {recent.map((item) => (
            <li key={`${item.day}-${item.what}`}>
              <span>{item.what}</span>
              <span>−{naira(item.share * money)}</span>
            </li>
          ))}
        </ul>
        <div className="stay__rent">
          <Icon name="home" />
          <span>Rent {naira(SHARE.rent * money)} · due on the 30th</span>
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
