"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";

// One bank balance holding the whole ₦200,000 plan. Something is bought, the
// number drops, and every part of the plan is left asking if it was theirs.
const plan = [
  { label: "Rent", tone: "mint" },
  { label: "Tithe", tone: "yellow" },
  { label: "Family", tone: "paper" },
  { label: "Debt", tone: "coral" },
  { label: "Left to live", tone: "lime" }
];

export default function MixedBalance() {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.5 });

  return (
    <figure
      ref={ref}
      className={`mix${inView ? " is-playing" : ""}`}
      aria-label="A bank balance of ₦200,000 drops to ₦185,000 after ₦15,000 on shoes. Rent, tithe, family, debt and daily money all sat in that one balance, so none of them can tell if the money was theirs."
    >
      <div className="mix__card" aria-hidden="true">
        <span className="mix__label">Account balance</span>
        <span className="mix__bal">
          <span className="mix__before">₦200,000</span>
          <span className="mix__after">₦185,000</span>
        </span>
        <div className="mix__alert">
          <span>Debit · Shoes</span>
          <strong>−₦15,000</strong>
        </div>
        <ul className="mix__plan">
          {plan.map((item, index) => (
            <li key={item.label} className={`mix__chip mix__chip--${item.tone}`} style={{ "--i": index }}>
              {item.label}
              <span className="mix__q">?</span>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}
