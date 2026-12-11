"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

// Example releases from the site's worked week (data/productContent.js).
const RELEASES = [
  { title: "'Parents' envelope released", body: "₦5,000 is ready to send.", when: "Sat 9:00am" },
  { title: "'Transport' envelope released", body: "₦1,500 for today's ride.", when: "Mon 7:00am" },
  { title: "'Fun / date night' released", body: "₦15,000 is yours to spend tonight.", when: "Fri 6:00pm" },
  { title: "'Tithe' envelope released", body: "₦15,000 is ready to give.", when: "Sun 8:00am" }
];

const DROP = { type: "spring", stiffness: 420, damping: 32, mass: 0.9 };

/** The body of an Android-style heads-up notification. */
export function PushCard({ title, body, when = "now", className = "" }) {
  return (
    <div className={`push ${className}`}>
      <div className="push__head">
        <img src="/images/iconwithoutbackground.png" alt="" />
        <span>Wisemonie</span>
        <span className="push__dot" aria-hidden="true">·</span>
        <span>{when}</span>
      </div>
      <p className="push__title">{title}</p>
      <p className="push__body">{body}</p>
    </div>
  );
}

/**
 * Lives inside the hero phone: drops down from the status bar like a real
 * push, holds, slides back up, and the next envelope's release comes in.
 */
export default function PushNotification() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(Boolean(reduce));

  useEffect(() => {
    if (reduce) {
      setShown(true);
      return undefined;
    }
    let timer = setTimeout(function cycle() {
      setShown(true);
      timer = setTimeout(() => {
        setShown(false);
        timer = setTimeout(() => {
          setIndex((current) => (current + 1) % RELEASES.length);
          cycle();
        }, 900);
      }, 4200);
    }, 1100);
    return () => clearTimeout(timer);
  }, [reduce]);

  const release = RELEASES[index];

  return (
    <div className="push-slot" role="status" aria-live="polite">
      <AnimatePresence>
        {shown ? (
          <motion.div
            key={index}
            className="push-slot__card"
            initial={reduce ? false : { y: "-140%", opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: "-140%", opacity: 0, transition: { duration: 0.35, ease: [0.4, 0, 1, 1] } }}
            transition={reduce ? { duration: 0 } : DROP}
          >
            <PushCard title={release.title} body={release.body} when="now" />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
