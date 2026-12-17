"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";

// The same twelve coins arrive in a different rhythm for each kind of income,
// then each one takes a colour (its envelope) and a place in the month.
// Slots run 0 to 11: four weeks, three slots a week. Coins are illustrative,
// not amounts.
const LIME = "#d9fc62";
const MINT = "#68e570";
const WEEKS = [0, 1, 2, 3];

const incomes = [
  {
    key: "salary",
    title: "Salary",
    line: "Rent first. Live on the rest.",
    envelopes: [["Living", LIME], ["Rent", MINT]],
    arrive: Array(12).fill(0),
    plan: [...[0, 1.4, 2.8, 4.2, 5.6, 7, 8.4, 9.8].map((slot) => [slot, 0]), ...Array(4).fill([11, 1])]
  },
  {
    key: "sales",
    title: "Daily sales",
    line: "Shop money stays apart from house money.",
    envelopes: [["House", LIME], ["Goods", MINT]],
    arrive: [0, 1, 2, 2, 3, 5, 6, 6, 7, 8, 10, 11],
    plan: WEEKS.flatMap((week) => [[week * 3 + 0.6, 0], [week * 3 + 2, 1], [week * 3 + 2, 1]])
  },
  {
    key: "client",
    title: "Client payments",
    line: "One payment, spread to the next.",
    envelopes: [["Living", LIME], ["Bills", MINT]],
    arrive: [...Array(8).fill(0), ...Array(4).fill(8)],
    plan: WEEKS.flatMap((week) => [[week * 3, 0], [week * 3 + 1, 0], [week * 3 + 2, 1]])
  },
  {
    key: "allowance",
    title: "Allowance",
    line: "Food and transport open bit by bit.",
    envelopes: [["Food", LIME], ["Transport", MINT]],
    arrive: [...Array(6).fill(0), ...Array(6).fill(6)],
    plan: WEEKS.flatMap((week) => [[week * 3, 0], [week * 3, 1], [week * 3 + 1.5, 0]])
  }
];

const LANE_IN = 124;
const LANE_PLAN = 236;
const slotX = (slot) => 31.5 + slot * 27;

// Coins sharing a slot stack upwards.
function place(slots, base) {
  const height = {};
  return slots.map((slot) => {
    const level = height[slot] || 0;
    height[slot] = level + 1;
    return { x: slotX(slot), y: base - level * 7.5 };
  });
}

const layouts = incomes.map((income) => ({
  arrive: place(income.arrive, LANE_IN),
  plan: place(income.plan.map(([slot]) => slot), LANE_PLAN)
}));

const DROP = { type: "spring", stiffness: 190, damping: 19 };

export default function InflowStage() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const seen = useInView(ref, { amount: 0.35 });
  const [active, setActive] = useState(0);
  const [run, setRun] = useState(0);
  const [planned, setPlanned] = useState(false);
  const [chosen, setChosen] = useState(false);

  useEffect(() => {
    if (reduce || !seen) return undefined;
    setPlanned(false);
    const settle = setTimeout(() => setPlanned(true), 1900);
    // Once someone picks a tab the stage stays on it.
    const next = chosen
      ? undefined
      : setTimeout(() => {
          setPlanned(false);
          setActive((index) => (index + 1) % incomes.length);
        }, 5600);
    return () => {
      clearTimeout(settle);
      clearTimeout(next);
    };
  }, [active, run, seen, reduce, chosen]);

  const choose = (index) => {
    setChosen(true);
    setPlanned(false);
    setActive(index);
    setRun((count) => count + 1);
  };

  const income = incomes[active];
  const layout = layouts[active];
  const settled = Boolean(reduce) || planned;

  return (
    <div className="flow" ref={ref}>
      <div className="flow__tabs" role="group" aria-label="Ways money comes in">
        {incomes.map((item, index) => (
          <button
            key={item.key}
            type="button"
            className="flow__tab"
            aria-pressed={index === active}
            onClick={() => choose(index)}
          >
            <strong>{item.title}</strong>
            <span>{item.line}</span>
          </button>
        ))}
      </div>

      <div className="flow__stage">
        <svg viewBox="0 0 360 272" aria-hidden="true">
          <text x="344" y="24" textAnchor="end" className="flow__label">Money in</text>
          <path d="M16 138 H344" className="flow__line" />
          <text x="344" y="172" textAnchor="end" className="flow__label">Your plan</text>
          <path d="M16 250 H344" className="flow__line" />
          {WEEKS.map((week) => (
            <text key={week} x={slotX(week * 3 + 1)} y="267" textAnchor="middle" className="flow__week">
              Week {week + 1}
            </text>
          ))}

          <AnimatePresence mode="popLayout" initial={false}>
            <motion.g key={`${income.key}-${run}`} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.25 }}>
              {layout.arrive.map((spot, index) => (
                <motion.circle
                  key={`ghost-${index}`}
                  cx={spot.x}
                  cy={spot.y}
                  r="11"
                  className="flow__ghost"
                  initial={false}
                  animate={{ opacity: settled ? 1 : 0 }}
                  transition={{ duration: reduce ? 0 : 0.4 }}
                />
              ))}
              {layout.arrive.map((from, index) => {
                const to = settled ? layout.plan[index] : from;
                const colour = income.envelopes[income.plan[index][1]][1];
                return (
                  <motion.g
                    key={index}
                    initial={reduce ? false : { x: from.x, y: -30 }}
                    animate={{ x: to.x, y: to.y }}
                    transition={reduce ? { duration: 0 } : { ...DROP, delay: index * (settled ? 0.06 : 0.09) }}
                  >
                    <motion.circle
                      r="11"
                      stroke="#06221f"
                      strokeWidth="1.5"
                      initial={false}
                      animate={{ fill: settled ? colour : "#ffffff" }}
                      transition={reduce ? { duration: 0 } : { duration: 0.3, delay: settled ? index * 0.06 : 0 }}
                    />
                    <text y="4.5" textAnchor="middle" className="flow__naira">₦</text>
                  </motion.g>
                );
              })}
            </motion.g>
          </AnimatePresence>
        </svg>
        <p className="flow__now" aria-hidden="true">{income.line}</p>
        <ul className="flow__key">
          {income.envelopes.map(([name, colour]) => (
            <li key={name}>
              <span style={{ background: colour }} aria-hidden="true" />
              {name}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
