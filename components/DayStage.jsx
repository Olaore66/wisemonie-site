"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import Icon from "@/components/Icon";
import { weekCalendar } from "@/data/productContent";

// The example week, one day at a time: the sun crosses the sky and each
// envelope opens as its time comes round.
const days = weekCalendar.days;
const naira = (amount) => Number(amount.replace(/[^\d]/g, ""));
const total = (items) => items.reduce((sum, item) => sum + naira(item.amount), 0);
const money = (value) => `₦${value.toLocaleString("en-NG")}`;
const weekTotal = money(total(days.flatMap((day) => day.items)));

const SKY = { dawn: "#ffdf9e", day: "#9fe3ea", dusk: "#f2955f", night: "#0b3340" };
function skyFor(time) {
  if (/evening/i.test(time)) return "night";
  const hour = parseInt(time, 10);
  if (/pm/i.test(time) && hour >= 5) return "dusk";
  return /am/i.test(time) && hour < 9 ? "dawn" : "day";
}

const TONES = [
  ["#68e570", "#2fae45"],
  ["#d9fc62", "#a9cc2f"],
  ["#f6f8f5", "#b9c7c1"],
  ["#02a399", "#01766f"]
];
const slotX = (index, count) => (360 / count) * (index + 0.5);
const sunY = (x) => 118 - 80 * Math.sin((Math.PI * Math.min(Math.max(x, 0), 360)) / 360);

export default function DayStage() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const seen = useInView(ref, { amount: 0.4 });
  const [active, setActive] = useState(0);
  const [run, setRun] = useState(0);
  const [passed, setPassed] = useState(0);
  const [chosen, setChosen] = useState(false);

  const day = days[active];
  const count = day.items.length;

  useEffect(() => {
    if (reduce || !seen) return undefined;
    const timers = day.items.map((_, index) =>
      setTimeout(() => setPassed(index + 1), 700 + index * 1100)
    );
    // Once someone picks a day the stage stays on it.
    if (!chosen) {
      timers.push(
        setTimeout(() => {
          setPassed(0);
          setActive((index) => (index + 1) % days.length);
        }, 700 + count * 1100 + 1900)
      );
    }
    return () => timers.forEach(clearTimeout);
  }, [day, count, run, seen, reduce, chosen]);

  const choose = (index) => {
    setChosen(true);
    setPassed(0);
    setActive(index);
    setRun((value) => value + 1);
  };

  const open = reduce ? count : passed;
  const sunX = open === 0 ? 14 : slotX(open - 1, count);
  const sky = open === 0 ? "dawn" : skyFor(day.items[open - 1].time);
  const glide = reduce ? { duration: 0 } : { duration: 0.9, ease: "easeInOut" };

  return (
    <div className="day" ref={ref}>
      <div className="day__tabs" role="group" aria-label="Day of the week">
        {days.map((item, index) => (
          <button
            key={item.day}
            type="button"
            aria-pressed={index === active}
            aria-label={item.full}
            onClick={() => choose(index)}
          >
            {item.day}
          </button>
        ))}
      </div>

      <div className="day__body">
        <motion.div
          className="day__sky"
          initial={false}
          animate={{ backgroundColor: SKY[sky] }}
          transition={glide}
          aria-hidden="true"
        >
          <svg viewBox="0 0 360 240">
            <motion.circle
              r="21"
              initial={false}
              animate={{ cx: sunX, cy: sunY(sunX), fill: sky === "night" ? "#f6f8f5" : "#ffb31a" }}
              transition={glide}
            />
            <path
              d="M0 240 V170 H26 V138 H58 V158 H84 V120 H92 V106 H98 V120 H112 V164 H146 V146 H180 V172 H206 V130 H240 V154 H262 V112 H296 V150 H326 V136 H360 V240 Z"
              fill="#016078"
            />
            <rect y="212" width="360" height="28" fill="#06221f" />
            {day.items.map((item, index) => {
              const x = slotX(index, count);
              const [front, back] = TONES[index % TONES.length];
              const opened = index < open;
              return (
                <g key={`${day.day}-${item.label}`}>
                  <rect x={x - 33} y="176" width="66" height="46" rx="6" fill={back} />
                  <motion.g
                    initial={false}
                    animate={{ y: opened ? 0 : 42, opacity: opened ? 1 : 0 }}
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 220, damping: 13, delay: opened ? 0.35 : 0 }}
                  >
                    <circle cx={x} cy="164" r="17" fill="#ffc62e" stroke="#06221f" strokeWidth="2" />
                    <text x={x} y="170.5" textAnchor="middle" fontSize="19" fill="#06221f">₦</text>
                  </motion.g>
                  <path
                    d={`M${x - 33} 180 L${x} 200 L${x + 33} 180 V219 a6 6 0 0 1 -6 6 H${x - 27} a6 6 0 0 1 -6 -6 Z`}
                    fill={front}
                  />
                  <motion.path
                    d={`M${x - 31} 179 L${x} 201 L${x + 31} 179 Z`}
                    fill={back}
                    stroke={back}
                    strokeWidth="4"
                    strokeLinejoin="round"
                    initial={false}
                    animate={{ opacity: opened ? 0 : 1 }}
                    transition={{ duration: reduce ? 0 : 0.2, delay: opened && !reduce ? 0.3 : 0 }}
                  />
                </g>
              );
            })}
          </svg>
        </motion.div>

        <div className="day__plan">
          <h3>{day.full}</h3>
          <ul>
            {day.items.map((item, index) => (
              <li key={`${day.day}-${item.label}`} className={index < open ? "is-open" : undefined}>
                <Icon name={item.icon} />
                <span className="day__what">
                  <strong>{item.label}</strong>
                  <small>{item.time}</small>
                </span>
                <span className="day__amount">{item.amount}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="day__total">
        <strong>{weekTotal}</strong> for the week. Every naira placed before Monday.
      </p>
    </div>
  );
}
