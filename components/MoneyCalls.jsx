"use client";

import { useRef } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import Icon from "@/components/Icon";
import { SHARE, naira, short, useMonthLoop } from "@/components/moneySizes";

// Money lands, then the messages start. Each one takes its piece of the bar.
// The account still shows the full amount; only the last line is really yours.
// Colours match the envelopes further down the page.
const calls = [
  { key: "rent", who: "Landlord", says: "Rent is due.", icon: "home" },
  { key: "family", who: "Mummy", says: "Please send something.", icon: "favorite" },
  { key: "debt", who: "Tunde", says: "Where is my money?", icon: "smartphone" },
  { key: "tithe", who: "Reminder", says: "Tithe on Sunday.", icon: "calendar_days" }
];

export default function MoneyCalls() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const seen = useInView(ref, { amount: 0.4 });
  // One beat per message, then one for what is left.
  const { day: beat, money } = useMonthLoop({
    playing: seen && !reduce,
    run: 3500,
    hold: 6500,
    days: calls.length + 1,
    first: 1
  });

  return (
    <figure
      ref={ref}
      className="calls"
      aria-label="Money comes in. The landlord, Mummy, Tunde and Sunday's tithe are all waiting for a part of it. The account still shows the full amount, but only 30% of it is really yours."
    >
      <div className="calls__in" aria-hidden="true">
        <span className="calls__coin">₦</span>
        <span>Money in</span>
        <strong>+{naira(money)}</strong>
      </div>

      <ul className="calls__list" aria-hidden="true">
        {calls.map((call, index) => (
          <li key={call.key} className={`calls__msg calls__msg--${call.key}${beat >= index + 1 ? " is-on" : ""}`}>
            <span className="calls__face">
              <Icon name={call.icon} />
            </span>
            <span className="calls__bubble">
              <b>{call.who}</b>
              {call.says}
            </span>
            <span className="calls__take">−{short(SHARE[call.key] * money)}</span>
          </li>
        ))}
      </ul>

      <div className="calls__bar" aria-hidden="true">
        {calls.map((call, index) => (
          <span
            key={call.key}
            className={`calls__part calls__part--${call.key}${beat >= index + 1 ? " is-on" : ""}`}
            style={{ flexGrow: SHARE[call.key] }}
          />
        ))}
        <span className="calls__part" style={{ flexGrow: SHARE.left }} />
      </div>

      <dl className="calls__end" aria-hidden="true">
        <div>
          <dt>Your account says</dt>
          <dd>{naira(money)}</dd>
        </div>
        <div className={`calls__yours${beat >= calls.length + 1 ? " is-on" : ""}`}>
          <dt>Really yours</dt>
          <dd>{naira(SHARE.left * money)}</dd>
        </div>
      </dl>
    </figure>
  );
}
