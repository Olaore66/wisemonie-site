"use client";

import { useRef, useState } from "react";
import { useInView } from "framer-motion";
import { SIZES, naira } from "@/components/moneySizes";

// One bank balance holding a whole plan, at a different size of money each
// time it plays. Something is bought, the
// number drops, and every part of the plan is left asking if it was theirs.
const SPENT = 0.075;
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
  const [size, setSize] = useState(1);
  const money = SIZES[size];

  return (
    <figure
      ref={ref}
      className={`mix${inView ? " is-playing" : ""}`}
      aria-label="A bank balance drops after some shopping. Rent, tithe, family, debt and daily money all sat in that one balance, so none of them can tell if the money was theirs. It goes the same way for small, middle and big money."
    >
      <div className="mix__card" aria-hidden="true">
        <span className="mix__label">Account balance</span>
        <span className="mix__bal">
          <span
            className="mix__before"
            onAnimationIteration={() => setSize((index) => (index + 1) % SIZES.length)}
          >
            {naira(money)}
          </span>
          <span className="mix__after">{naira(money * (1 - SPENT))}</span>
        </span>
        <div className="mix__alert">
          <span>Debit · Shopping</span>
          <strong>−{naira(money * SPENT)}</strong>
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
