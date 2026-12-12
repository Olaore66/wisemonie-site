"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

// "blows it up" bursts apart once when it comes into view, then lands a little
// crooked. Per letter: burst x, burst y (em), burst turn, resting turn (deg).
const WORDS = [
  [["b", -1.5, -0.7, -70, -5], ["l", -0.9, 0.9, 55, 4], ["o", -0.5, -1.1, -40, -3], ["w", -0.2, 0.8, 35, 5], ["s", 0.1, -0.9, 60, -4]],
  [["i", -0.2, 1, -50, 5], ["t", 0.3, -1.1, 45, -5]],
  [["u", 0.6, 0.8, -35, 4], ["p", 1.1, -0.8, 65, 8]]
];

export default function BlowUpLine() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const seen = useInView(ref, { once: true, amount: 0.7 });

  return (
    <p className="blowup__line" ref={ref}>
      Your financial strategy means nothing if your behaviour{" "}
      <span className="sr-only">blows it up.</span>
      <span aria-hidden="true">
        {WORDS.map((letters, index) => (
          <span key={index}>
            <span className="blowup__word">
              {letters.map(([letter, x, y, turn, rest]) => (
                <motion.span
                  key={letter}
                  initial={{ rotate: reduce ? rest : 0 }}
                  animate={
                    seen && !reduce
                      ? {
                          x: ["0em", `${x}em`, "0em"],
                          y: ["0em", `${y}em`, "0em"],
                          rotate: [0, turn, rest]
                        }
                      : { rotate: reduce ? rest : 0 }
                  }
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { duration: 1.3, delay: 0.7, times: [0, 0.28, 1], ease: ["easeOut", [0.6, 0, 0.2, 1]] }
                  }
                >
                  {letter}
                </motion.span>
              ))}
            </span>
            {index < WORDS.length - 1 ? " " : "."}
          </span>
        ))}
      </span>
    </p>
  );
}
