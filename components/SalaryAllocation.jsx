"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { SHARE, SIZES, naira, short } from "@/components/moneySizes";

// One plan at three sizes of money. The shares never change, only the amounts.
// It moves through the sizes by itself until someone picks one.
const envelopes = [
  { key: "rent", label: "Rent", share: SHARE.rent, pct: 40, note: "Locked till the 30th", locked: true },
  { key: "tithe", label: "Tithe", share: SHARE.tithe, pct: 10, note: "Opens Sun 8:00am", locked: true },
  { key: "family", label: "Family", share: SHARE.family, pct: 10, note: "Opens Sat 9:00am", locked: true },
  { key: "debt", label: "Debt", share: SHARE.debt, pct: 10, note: "Locked", locked: true },
  { key: "left", label: "Left to live", share: SHARE.left, pct: 30, note: "Yours to spend", locked: false }
];

const EASE = [0.22, 1, 0.36, 1];
const SPRING = { type: "spring", stiffness: 300, damping: 24 };

const TAKEN = 1 - SHARE.left;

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

      {/* one note drops in as the money arrives */}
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
  const visible = useInView(ref, { amount: 0.4 });
  const [size, setSize] = useState(0);
  const [picked, setPicked] = useState(false);
  const money = SIZES[size];

  useEffect(() => {
    if (reduce || picked || !visible) return undefined;
    // The first size stays longer, so the envelopes finish filling.
    const next = setTimeout(() => setSize((index) => (index + 1) % SIZES.length), size === 0 ? 5200 : 3600);
    return () => clearTimeout(next);
  }, [reduce, picked, visible, size]);

  return (
    <figure
      ref={ref}
      className="pour"
      aria-label="Whatever comes in, rent, tithe, family and debt each get their own envelope. The last envelope, 30%, is yours to spend."
    >
      <div className="pour__sizes" role="group" aria-label="See the plan with a different amount">
        {SIZES.map((amount, index) => (
          <button
            key={amount}
            type="button"
            aria-pressed={index === size}
            onClick={() => {
              setPicked(true);
              setSize(index);
            }}
          >
            {short(amount)}
          </button>
        ))}
      </div>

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
          <strong key={money} className="pour__swap">{naira(money)}</strong>
        </span>
      </motion.div>

      <ul className="pour__row" aria-hidden="true">
        {envelopes.map((item, index) => (
          <li key={item.key} className={`pour__item pour__item--${item.key}`}>
            <EnvelopeArt item={item} index={index} play={play} reduce={reduce} />
            <span className="pour__label">{item.label}</span>
            <span key={money} className="pour__amount pour__swap">{short(item.share * money)}</span>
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
        <span>Kept for them</span>
        <strong>{naira(TAKEN * money)}</strong>
        <span className="pour__sum-free">Really yours <strong>{naira(SHARE.left * money)}</strong></span>
      </motion.p>
    </figure>
  );
}
