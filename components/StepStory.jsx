"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { flowSteps } from "@/data/productContent";

// One scene that follows the reader through the four steps: money lands, splits
// into envelopes, gets its opening times, then one envelope pays for lunch.
const SPRING = { type: "spring", stiffness: 170, damping: 20 };

const envelopes = [
  { name: "Transport", x: 16, fill: "#68e570", back: "#2fae45", when: "7:00am" },
  { name: "Food", x: 130, fill: "#d9fc62", back: "#a9cc2f", when: "11:00am" },
  { name: "Rent", x: 244, fill: "#f6f8f5", back: "#b9c7c1", when: "30th" }
];

const coins = envelopes.flatMap((envelope, column) =>
  [0, 1, 2].map((row) => ({
    id: `${column}-${row}`,
    wallet: { x: 124 + ((column * 3 + row) % 5) * 28, y: column * 3 + row < 5 ? 122 : 100 },
    envelope: { x: envelope.x + 24 + row * 26, y: 190 },
    lunch: column === 1 && row === 1
  }))
);

function Scene({ step, reduce }) {
  const move = (delay = 0) => (reduce ? { duration: 0 } : { ...SPRING, delay });

  return (
    <svg viewBox="0 0 360 290" aria-hidden="true">
      {/* envelope backs */}
      {envelopes.map((item, index) => (
        <motion.rect
          key={item.name}
          x={item.x}
          y="192"
          width="100"
          height="76"
          rx="9"
          fill={item.back}
          initial={false}
          animate={{ y: step >= 1 ? 0 : 130 }}
          transition={move(index * 0.07)}
        />
      ))}

      {/* lunch */}
      <motion.g
        initial={false}
        animate={{ scale: step === 3 ? 1 : 0, opacity: step === 3 ? 1 : 0 }}
        transition={move(step === 3 ? 0.35 : 0)}
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
      >
        <path d="M168 38 q-6 -8 0 -16 M181 38 q-6 -8 0 -16 M194 38 q-6 -8 0 -16" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M144 74 a37 28 0 0 1 74 0 Z" fill="#ff8a4c" />
        <circle cx="168" cy="62" r="4" fill="#d9fc62" />
        <circle cx="184" cy="55" r="4" fill="#d9fc62" />
        <circle cx="199" cy="64" r="4" fill="#d9fc62" />
        <path d="M134 74 H228 a47 34 0 0 1 -94 0 Z" fill="#fff" />
      </motion.g>

      {/* the wallet money lands in */}
      <motion.g
        initial={false}
        animate={{ y: step === 0 ? 0 : -190, opacity: step === 0 ? 1 : 0 }}
        transition={move()}
      >
        <rect x="90" y="84" width="180" height="118" rx="16" fill="#06221f" />
      </motion.g>

      {coins.map((coin, index) => {
        const spent = step === 3 && coin.lunch;
        const target = step === 0 ? coin.wallet : spent ? { x: 180, y: 96 } : coin.envelope;
        return (
          <motion.g
            key={coin.id}
            initial={reduce ? false : { x: coin.wallet.x, y: -30 }}
            animate={{ ...target, opacity: spent ? 0 : 1 }}
            transition={
              reduce
                ? { duration: 0 }
                : { ...SPRING, delay: step === 3 ? 0 : index * 0.05, opacity: { duration: 0.2, delay: spent ? 0.35 : 0 } }
            }
          >
            <circle r="14" fill="#ffc62e" stroke="#06221f" strokeWidth="2" />
            <text y="5.5" textAnchor="middle" fontSize="16" fill="#06221f">₦</text>
          </motion.g>
        );
      })}

      <motion.g
        initial={false}
        animate={{ y: step === 0 ? 0 : -190, opacity: step === 0 ? 1 : 0 }}
        transition={move()}
      >
        <path d="M90 128 H270 V186 a16 16 0 0 1 -16 16 H106 a16 16 0 0 1 -16 -16 Z" fill="#12443e" />
        <circle cx="246" cy="165" r="8" fill="#d9fc62" />
        <text x="112" y="172" fontSize="20" fill="#fff">Money in</text>
      </motion.g>

      {/* envelope fronts */}
      {envelopes.map((item, index) => (
        <motion.g
          key={item.name}
          initial={false}
          animate={{ y: step >= 1 ? 0 : 130 }}
          transition={move(index * 0.07)}
        >
          <path
            d={`M${item.x} 198 L${item.x + 50} 226 L${item.x + 100} 198 V264 a9 9 0 0 1 -9 9 H${item.x + 9} a9 9 0 0 1 -9 -9 Z`}
            fill={item.fill}
          />
          <text x={item.x + 50} y="258" textAnchor="middle" fontSize="17" fill="#06221f">{item.name}</text>
        </motion.g>
      ))}

      {/* opening times */}
      {envelopes.map((item, index) => {
        const shown = step === 2 || (step === 3 && index !== 1);
        return (
          <motion.g
            key={item.name}
            initial={false}
            animate={{ scale: shown ? 1 : 0, opacity: shown ? 1 : 0 }}
            transition={move(step === 2 ? 0.1 + index * 0.12 : 0)}
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          >
            <circle cx={item.x + 50} cy="96" r="27" fill="#fff" stroke="#06221f" strokeWidth="3" />
            {index === 2 ? (
              <>
                <path d={`M${item.x + 42} 94 v-6 a8 8 0 0 1 16 0 v6`} fill="none" stroke="#06221f" strokeWidth="4" />
                <rect x={item.x + 37} y="93" width="26" height="18" rx="4" fill="#06221f" />
              </>
            ) : (
              <path
                d={index === 0 ? `M${item.x + 50} 80 V96 L${item.x + 43} 107` : `M${item.x + 50} 80 V96 L${item.x + 44} 85`}
                fill="none"
                stroke="#06221f"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            <text x={item.x + 50} y="147" textAnchor="middle" fontSize="18" fill="#fff">{item.when}</text>
          </motion.g>
        );
      })}
    </svg>
  );
}

export default function StepStory() {
  const listRef = useRef(null);
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    const items = [...listRef.current.children];
    const wide = window.matchMedia("(min-width: 801px)");
    let frame = 0;
    // The current step is the last one whose top has crossed the reading line:
    // mid-screen on desktop, under the pinned scene on phones. Reading the
    // position, not crossings, keeps the scene right after a fast fling.
    const update = () => {
      frame = 0;
      const line = window.innerHeight * (wide.matches ? 0.55 : 0.72);
      const crossed = items.filter((item) => item.getBoundingClientRect().top <= line).length;
      setStep(Math.max(0, crossed - 1));
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  return (
    <section className="story" aria-label="The four steps">
      <div className="story__pin">
        <div className="story__stage">
          <Scene step={step} reduce={Boolean(reduce)} />
        </div>
      </div>
      <ol className="story__steps" ref={listRef}>
        {flowSteps.map((item, index) => (
          <li key={item.title} className={index === step ? "is-active" : undefined}>
            <span className="story__number" aria-hidden="true">{index + 1}</span>
            <h2>{item.title}</h2>
            <p>{item.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
