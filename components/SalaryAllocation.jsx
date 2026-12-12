"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

// The site's worked example: a ₦200,000 salary. Release notes come from the
// FAQ (rent hard-locked to the 30th) and the example week.
const envelopes = [
  { key: "rent", label: "Rent", amount: 80000, pct: 40, note: "Locked till the 30th", locked: true },
  { key: "tithe", label: "Tithe", amount: 25000, pct: 12.5, note: "Opens Sun 8:00am", locked: true },
  { key: "family", label: "Family", amount: 20000, pct: 10, note: "Opens Sat 9:00am", locked: true },
  { key: "debt", label: "Debt", amount: 15000, pct: 7.5, note: "Locked", locked: true },
  { key: "left", label: "Left to live", amount: 60000, pct: 30, note: "Yours to spend", locked: false }
];

const EASE = [0.22, 1, 0.36, 1];
const SPRING = { type: "spring", stiffness: 300, damping: 24 };

const short = (n) => `₦${Math.round(n / 1000)}K`;

function EnvelopeArt({ item, index, play, reduce }) {
  // How far the banknotes stick out of the envelope: rent (the biggest share)
  // is stuffed, debt barely peeks out.
  const rise = 10 + 34 * Math.min(1, item.pct / 40);
  const base = 0.5 + index * 0.32;
  const spring = (extra = 0) => (reduce ? { duration: 0 } : { ...SPRING, delay: base + extra });

  return (
    <svg className="pour__svg" viewBox="0 0 120 124" aria-hidden="true">
      {/* open flap, folded up behind the notes */}
      <path d="M10 46 L60 20 L110 46 Z" className="pour__flap" />
      {/* back of the envelope */}
      <rect x="8" y="44" width="104" height="76" rx="7" className="pour__back" />

      {/* banknotes rising out of the envelope to its share */}
      <motion.g
        initial={reduce ? false : { y: 70 }}
        animate={play ? { y: 0 } : undefined}
        transition={reduce ? { duration: 0 } : { duration: 1.1, ease: EASE, delay: base }}
      >
        <rect x="22" y={50 - rise + 6} width="70" height="60" rx="3" className="pour__bill pour__bill--3" transform="rotate(-6 57 80)" />
        <rect x="28" y={50 - rise + 2} width="70" height="60" rx="3" className="pour__bill pour__bill--2" transform="rotate(5 63 80)" />
        <rect x="25" y={50 - rise} width="70" height="60" rx="3" className="pour__bill" />
        <circle cx="60" cy={50 - rise + 13} r="6.5" className="pour__bill-mark" />
        <rect x="31" y={50 - rise + 5} width="10" height="3" rx="1.5" className="pour__bill-mark-fill" />
      </motion.g>

      {/* front pocket */}
      <path d="M8 58 L60 90 L112 58 V113 a7 7 0 0 1 -7 7 H15 a7 7 0 0 1 -7 -7 Z" className="pour__front" />

      {/* one note drops in as the salary arrives */}
      <motion.g
        initial={reduce ? false : { y: -60, opacity: 0, rotate: -10 }}
        animate={play ? { y: 30, opacity: [0, 1, 1, 0], rotate: 0 } : undefined}
        transition={reduce ? { duration: 0 } : { duration: 0.8, ease: EASE, delay: base - 0.2, times: [0, 0.2, 0.7, 1] }}
      >
        <rect x="40" y="0" width="40" height="22" rx="3" className="pour__bill" />
        <circle cx="60" cy="11" r="5" className="pour__bill-mark" />
      </motion.g>

      {item.locked ? (
        <motion.g
          initial={reduce ? false : { scale: 0, opacity: 0 }}
          animate={play ? { scale: 1, opacity: 1 } : undefined}
          transition={spring(0.8)}
          style={{ originX: "60px", originY: "100px" }}
        >
          <circle cx="60" cy="100" r="11" className="pour__lock-bg" />
          <path d="M55.5 99v-3a4.5 4.5 0 0 1 9 0v3" className="pour__lock-shackle" />
          <rect x="54" y="98.5" width="12" height="9" rx="2" className="pour__lock-body" />
        </motion.g>
      ) : (
        <motion.g
          initial={reduce ? false : { scale: 0, opacity: 0 }}
          animate={play ? { scale: 1, opacity: 1 } : undefined}
          transition={spring(0.8)}
          style={{ originX: "60px", originY: "100px" }}
        >
          <circle cx="60" cy="100" r="11" className="pour__lock-bg" />
          <path d="M54.5 100.5l3.5 3.5 7-7.5" className="pour__tick" />
        </motion.g>
      )}
    </svg>
  );
}

export default function SalaryAllocation() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const seen = useInView(ref, { once: true, margin: "0px 0px -20% 0px" });
  const play = Boolean(reduce) || seen;

  return (
    <figure
      ref={ref}
      className="pour"
      aria-label="When ₦200,000 comes in, ₦140,000 is already committed to rent, tithe, family and debt, leaving ₦60,000 to actually live on."
    >
      <motion.div
        className="pour__salary"
        initial={reduce ? false : { y: -14, opacity: 0 }}
        animate={play ? { y: 0, opacity: 1 } : undefined}
        transition={reduce ? { duration: 0 } : { ...SPRING, delay: 0.1 }}
        aria-hidden="true"
      >
        <span className="pour__salary-icon">₦</span>
        <span>
          <small>Money in</small>
          <strong>₦200,000</strong>
        </span>
      </motion.div>

      <ul className="pour__row" aria-hidden="true">
        {envelopes.map((item, index) => (
          <li key={item.key} className={`pour__item pour__item--${item.key}`}>
            <EnvelopeArt item={item} index={index} play={play} reduce={reduce} />
            <span className="pour__label">{item.label}</span>
            <span className="pour__amount">{short(item.amount)}</span>
            <span className="pour__note-text">{item.note}</span>
          </li>
        ))}
      </ul>

      <motion.p
        className="pour__sum"
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={play ? { opacity: 1, y: 0 } : undefined}
        transition={reduce ? { duration: 0 } : { duration: 0.6, ease: EASE, delay: 2.4 }}
        aria-hidden="true"
      >
        <span>Already spoken for</span>
        <strong>₦140,000</strong>
        <span className="pour__sum-free">Free to spend <strong>₦60,000</strong></span>
      </motion.p>
    </figure>
  );
}
