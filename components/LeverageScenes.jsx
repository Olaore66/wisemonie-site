"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";

// Four thoughts people already have, each answered by a small looping scene.
// The drawings are complete without animation: the keyframes in ledger.css
// only run while the section is on screen, and never under reduced motion.

function SealedEnvelope({ x, y, w, h, fill, flap }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx="7" fill={fill} />
      <path
        d={`M${x + 3} ${y + 2} L${x + w / 2} ${y + h * 0.52} L${x + w - 3} ${y + 2} Z`}
        fill={flap}
        stroke={flap}
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </>
  );
}

function AffordScene() {
  return (
    <svg viewBox="0 0 200 160">
      <g className="sc-tag">
        <path d="M70 16 H132 a8 8 0 0 1 8 8 V46 a8 8 0 0 1 -8 8 H70 L54 35 Z" fill="#fff" />
        <circle cx="69" cy="35" r="4" fill="#016078" />
        <text x="106" y="42" textAnchor="middle" fontSize="20" fill="#06221f">₦8K</text>
      </g>
      <SealedEnvelope x={46} y={72} w={108} h={70} fill="#d9fc62" flap="#bfe43f" />
      <text x="100" y="134" textAnchor="middle" fontSize="20" fill="#06221f">Fun</text>
      <g className="sc-pop sc-pop--tick">
        <circle cx="152" cy="74" r="17" fill="#06221f" />
        <path d="M144 74 l6 6 l11 -12" fill="none" stroke="#d9fc62" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

function RememberScene() {
  const notes = [
    { label: "Rent", x: 54, fill: "#fff" },
    { label: "Tithe", x: 74, fill: "#d9fc62" },
    { label: "Family", x: 92, fill: "#b9f5be" }
  ];
  return (
    <svg viewBox="0 0 200 160">
      {notes.map((note, index) => (
        <g key={note.label} className={`sc-note sc-note--${index + 1}`}>
          <rect x={note.x} y="76" width="54" height="30" rx="6" fill={note.fill} />
          <text x={note.x + 27} y="97" textAnchor="middle" fontSize="17" fill="#06221f">{note.label}</text>
        </g>
      ))}
      <SealedEnvelope x={44} y={84} w={112} h={64} fill="#06221f" flap="#12443e" />
      <g className="sc-pop sc-pop--lock">
        <circle cx="100" cy="118" r="17" fill="#d9fc62" />
        <path d="M94 116 v-4 a6 6 0 0 1 12 0 v4" fill="none" stroke="#06221f" strokeWidth="3.5" />
        <rect x="91" y="115" width="18" height="13" rx="3" fill="#06221f" />
      </g>
    </svg>
  );
}

function TransportScene() {
  return (
    <svg viewBox="0 0 200 160">
      <g className="sc-bus">
        <rect x="64" y="22" width="72" height="42" rx="8" fill="#ffc62e" />
        <rect x="64" y="46" width="72" height="4" fill="#06221f" />
        <rect x="64" y="53" width="72" height="3" fill="#06221f" />
        <rect x="71" y="28" width="15" height="13" rx="2.5" fill="#e9fbff" />
        <rect x="90" y="28" width="15" height="13" rx="2.5" fill="#e9fbff" />
        <path d="M109 28 h15 q5 0 6 6 l1 7 h-22 z" fill="#e9fbff" />
        <circle cx="81" cy="66" r="8" fill="#06221f" />
        <circle cx="81" cy="66" r="3" fill="#fff" />
        <circle cx="120" cy="66" r="8" fill="#06221f" />
        <circle cx="120" cy="66" r="3" fill="#fff" />
      </g>
      <path d="M0 76 H200" stroke="#06221f" strokeWidth="3" />
      {["M", "T", "W", "T", "F"].map((day, index) => {
        const cx = 24 + index * 38;
        return (
          <g key={index}>
            <circle cx={cx} cy="106" r="15" fill="none" stroke="#9fb5ae" strokeWidth="2" strokeDasharray="4 4" />
            <g className="sc-fare" style={{ animationDelay: `${0.75 + index * 0.5}s` }}>
              <circle cx={cx} cy="106" r="16" fill="#02a399" />
              <text x={cx} y="113" textAnchor="middle" fontSize="19" fill="#fff">₦</text>
            </g>
            <text x={cx} y="146" textAnchor="middle" fontSize="18" fill="#06221f">{day}</text>
          </g>
        );
      })}
    </svg>
  );
}

function YouScene() {
  return (
    <svg viewBox="0 0 200 160">
      <SealedEnvelope x={4} y={96} w={56} h={46} fill="#016078" flap="#014a5d" />
      <text x="32" y="136" textAnchor="middle" fontSize="15" fill="#fff">Rent</text>
      <SealedEnvelope x={140} y={96} w={56} h={46} fill="#02a399" flap="#028279" />
      <text x="168" y="136" textAnchor="middle" fontSize="15" fill="#fff">Family</text>
      <g className="sc-heart">
        <path d="M100 58 C70 38 78 14 92 18 C97 19 100 24 100 27 C100 24 103 19 108 18 C122 14 130 38 100 58 Z" fill="#ff6b57" />
      </g>
      <g className="sc-you">
        <SealedEnvelope x={63} y={72} w={74} h={70} fill="#06221f" flap="#12443e" />
        <text x="100" y="133" textAnchor="middle" fontSize="21" fill="#fff">You</text>
      </g>
    </svg>
  );
}

const scenes = [
  { key: "afford", thought: "Can I afford this?", answer: "Ask the envelope.", Art: AffordScene },
  { key: "remember", thought: "Don't touch that money.", answer: "The plan remembers.", Art: RememberScene },
  { key: "transport", thought: "That was my transport.", answer: "It opens each morning.", Art: TransportScene },
  { key: "you", thought: "What about me?", answer: "You get an envelope too.", Art: YouScene }
];

export default function LeverageScenes() {
  const ref = useRef(null);
  const seen = useInView(ref, { amount: 0.1 });

  return (
    <ul ref={ref} className={`scenes${seen ? " is-playing" : ""}`}>
      {scenes.map(({ key, thought, answer, Art }) => (
        <li key={key}>
          <div className={`scenes__art scenes__art--${key}`} aria-hidden="true">
            <Art />
          </div>
          <h3>&ldquo;{thought}&rdquo;</h3>
          <p>{answer}</p>
        </li>
      ))}
    </ul>
  );
}
