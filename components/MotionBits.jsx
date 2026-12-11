"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];
const SPRING = { type: "spring", stiffness: 260, damping: 22 };

const naira = (value) => `₦${Math.round(value).toLocaleString("en-NG")}`;

/** Counts from 0 up to `to` the first time it is seen. */
export function CountUp({ to, format = naira, duration = 1.6 }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();
  const [value, setValue] = useState(to);

  useEffect(() => {
    if (reduce) {
      setValue(to);
      return undefined;
    }
    if (!seen) {
      setValue(0);
      return undefined;
    }
    const controls = animate(0, to, { duration, ease: EASE, onUpdate: setValue });
    return () => controls.stop();
  }, [seen, reduce, to, duration]);

  return (
    <span ref={ref} className="count-up">
      <span aria-hidden="true">{format(value)}</span>
      <span className="sr-only">{format(to)}</span>
    </span>
  );
}

/** A small clock face whose hands sweep round to the given time. */
export function ClockFace({ hour = 7, minute = 0, label = "7:00am", className = "" }) {
  const reduce = useReducedMotion();
  const hourAngle = (hour % 12) * 30 + minute * 0.5 + 360;
  const minuteAngle = minute * 6 + 720;

  return (
    <motion.div
      className={`clock-face ${className}`}
      initial={reduce ? false : { scale: 0.6, opacity: 0, rotate: -12 }}
      whileInView={{ scale: 1, opacity: 1, rotate: 0 }}
      viewport={{ once: true }}
      transition={reduce ? { duration: 0 } : { ...SPRING, delay: 0.5 }}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="46" className="clock-face__rim" />
        {Array.from({ length: 12 }, (_, i) => (
          <line
            key={i}
            x1="50"
            y1="9"
            x2="50"
            y2={i % 3 === 0 ? 17 : 13}
            transform={`rotate(${i * 30} 50 50)`}
            className="clock-face__tick"
          />
        ))}
        <motion.line
          x1="50" y1="50" x2="50" y2="28"
          className="clock-face__hour"
          style={{ originX: "50px", originY: "50px" }}
          initial={reduce ? false : { rotate: 0 }}
          whileInView={{ rotate: hourAngle }}
          viewport={{ once: true }}
          transition={{ duration: reduce ? 0 : 2.4, ease: EASE, delay: 0.7 }}
        />
        <motion.line
          x1="50" y1="50" x2="50" y2="16"
          className="clock-face__minute"
          style={{ originX: "50px", originY: "50px" }}
          initial={reduce ? false : { rotate: 0 }}
          whileInView={{ rotate: minuteAngle }}
          viewport={{ once: true }}
          transition={{ duration: reduce ? 0 : 2.4, ease: EASE, delay: 0.7 }}
        />
        <circle cx="50" cy="50" r="4" className="clock-face__pin" />
      </svg>
      <span>{label}</span>
    </motion.div>
  );
}

/**
 * Floating money cards laid over a photo. Each one springs in after the one
 * before it, then bobs gently so the scene feels alive.
 */
export function FloatingCards({ cards, className = "" }) {
  const reduce = useReducedMotion();

  return (
    <div className={`float-cards ${className}`} aria-hidden="true">
      {cards.map((card, index) => (
        <motion.div
          key={card.title}
          className={`float-card float-card--${index + 1}${card.tone ? ` float-card--${card.tone}` : ""}`}
          initial={reduce ? false : { opacity: 0, y: 26, scale: 0.9 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "0px 0px -10% 0px" }}
          transition={reduce ? { duration: 0 } : { ...SPRING, delay: 0.6 + index * 0.28 }}
        >
          <motion.div
            className="float-card__inner"
            animate={reduce ? undefined : { y: [0, -6, 0] }}
            transition={{ duration: 4.5 + index, repeat: Infinity, ease: "easeInOut", delay: 1.6 + index * 0.4 }}
          >
            <span className="float-card__dot" />
            <span className="float-card__text">
              <strong>{card.title}</strong>
              <small>{card.meta}</small>
            </span>
            {card.amount ? <span className="float-card__amount">{card.amount}</span> : null}
          </motion.div>
        </motion.div>
      ))}
    </div>
  );
}

/** Wraps an envelope so it lifts, tilts open and flashes "released" in turn. */
export function OpeningEnvelope({ index = 0, children }) {
  const reduce = useReducedMotion();
  const delay = 0.35 + index * 0.45;

  return (
    <span className="opening-env">
      <motion.span
        className="opening-env__body"
        initial={reduce ? false : { y: 18, rotate: -14, opacity: 0 }}
        whileInView={{ y: 0, rotate: 0, opacity: 1 }}
        viewport={{ once: true, margin: "0px 0px -12% 0px" }}
        transition={reduce ? { duration: 0 } : { ...SPRING, delay }}
      >
        {children}
      </motion.span>
      <motion.span
        className="opening-env__tag"
        initial={reduce ? false : { opacity: 0, x: -8, scale: 0.85 }}
        whileInView={{ opacity: 1, x: 0, scale: 1 }}
        viewport={{ once: true, margin: "0px 0px -12% 0px" }}
        transition={reduce ? { duration: 0 } : { ...SPRING, delay: delay + 0.35 }}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M5 7V5a3 3 0 0 1 5.8-1.1" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="3" y="7" width="10" height="7" rx="1.5" fill="currentColor" />
        </svg>
        Released
      </motion.span>
    </span>
  );
}
