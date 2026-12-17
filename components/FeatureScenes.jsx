"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";

// Each feature acted out. The drawing as written is the finished state, so it
// also works still; the fx-* keyframes in ledger.css play it while in view.
const INK = "#06221f";

function Sealed({ x, y, w = 96, h = 70, fill, flap, label }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx="8" fill={fill} />
      <path
        d={`M${x + 3} ${y + 3} L${x + w / 2} ${y + h * 0.46} L${x + w - 3} ${y + 3} Z`}
        fill={flap}
        stroke={flap}
        strokeWidth="5"
        strokeLinejoin="round"
      />
      {label && (
        <text x={x + w / 2} y={y + h - 11} textAnchor="middle" fontSize="16" fill={INK}>{label}</text>
      )}
    </>
  );
}

function Back({ x, y, w = 96, h = 70, flap }) {
  return <rect x={x} y={y} width={w} height={h} rx="8" fill={flap} />;
}

function Front({ x, y, w = 96, h = 70, fill, label }) {
  return (
    <>
      <path
        d={`M${x} ${y + 5} L${x + w / 2} ${y + h * 0.4} L${x + w} ${y + 5} V${y + h - 4} a8 8 0 0 1 -8 8 H${x + 8} a8 8 0 0 1 -8 -8 Z`}
        fill={fill}
      />
      <text x={x + w / 2} y={y + h - 10} textAnchor="middle" fontSize="16" fill={INK}>{label}</text>
    </>
  );
}

function Coin({ x, y, className }) {
  return (
    <g className={className}>
      <circle cx={x} cy={y} r="15" fill="#ffc62e" stroke={INK} strokeWidth="2" />
      <text x={x} y={y + 6} textAnchor="middle" fontSize="17" fill={INK}>₦</text>
    </g>
  );
}

const pile = [
  { label: "Rent", x: 6, y: 36, fill: "#68e570", flap: "#2fae45" },
  { label: "Food", x: 112, y: 36, fill: "#d9fc62", flap: "#a9cc2f" },
  { label: "Tithe", x: 218, y: 36, fill: "#ffc62e", flap: "#d99f0c" },
  { label: "Family", x: 59, y: 122, fill: "#f6f8f5", flap: "#b9c7c1" },
  { label: "Fun", x: 165, y: 122, fill: "#ff9a86", flap: "#e0614b" }
];

function Envelopes() {
  return pile.map((item, index) => (
    <g
      key={item.label}
      className="fx-deal"
      style={{ "--dx": `${112 - item.x}px`, "--dy": `${79 - item.y}px`, "--i": index }}
    >
      <Sealed {...item} />
    </g>
  ));
}

function Releases() {
  return (
    <>
      <circle cx="84" cy="96" r="68" fill="#fff" stroke={INK} strokeWidth="5" />
      {[0, 90, 180, 270].map((turn) => (
        <path key={turn} d="M84 38 v9" stroke={INK} strokeWidth="5" strokeLinecap="round" transform={`rotate(${turn} 84 96)`} />
      ))}
      <path className="fx-hour" d="M84 96 V62" stroke={INK} strokeWidth="8" strokeLinecap="round" />
      <path className="fx-minute" d="M84 96 V50" stroke="#02a399" strokeWidth="5" strokeLinecap="round" />
      <circle cx="84" cy="96" r="6" fill={INK} />
      <text x="84" y="204" textAnchor="middle" fontSize="24" fill={INK}>7:00am</text>
      <Back x={186} y={88} w={122} h={84} flap="#014a5d" />
      <Coin x={247} y={82} className="fx-pop" />
      <path d="M186 93 L247 124 L308 93 V168 a8 8 0 0 1 -8 8 H194 a8 8 0 0 1 -8 -8 Z" fill="#016078" />
      <g className="fx-shut">
        <path d="M189 91 L247 124 L305 91 Z" fill="#014a5d" stroke="#014a5d" strokeWidth="5" strokeLinejoin="round" />
      </g>
      <text x="247" y="161" textAnchor="middle" fontSize="18" fill="#fff">Transport</text>
    </>
  );
}

const jars = [
  { label: "Rent", fill: "#68e570", level: 1 },
  { label: "Tithe", fill: "#d9fc62", level: 1 },
  { label: "Family", fill: "#1cc4b9", level: 1 },
  { label: "Free", fill: "#ffc62e", level: 0.4 }
];

function Essentials() {
  return jars.map((jar, index) => {
    const x = 8 + index * 79;
    const height = 148 * jar.level;
    return (
      <g key={jar.label}>
        <rect x={x + 6} y={178 - height} width="56" height={height} rx="9" fill={jar.fill} className="fx-fill" style={{ "--i": index }} />
        <rect x={x} y="24" width="68" height="160" rx="14" fill="none" stroke="#fff" strokeWidth="4" />
        <text x={x + 34} y="211" textAnchor="middle" fontSize="17" fill="#fff">{jar.label}</text>
      </g>
    );
  });
}

function Rules() {
  return (
    <>
      <g className="fx-shake">
        <Sealed x={10} y={56} w={138} h={104} fill="#f6f8f5" flap="#b9c7c1" />
        <path className="fx-shackle" d="M67 112 V97 a12 12 0 0 1 24 0 V112" fill="none" stroke={INK} strokeWidth="7" />
        <rect x="56" y="108" width="46" height="36" rx="8" fill={INK} />
        <circle cx="79" cy="123" r="5" fill="#d9fc62" />
        <path d="M79 124 V134" stroke="#d9fc62" strokeWidth="4" strokeLinecap="round" />
      </g>
      <text x="79" y="194" textAnchor="middle" fontSize="18" fill={INK}>Rent, locked</text>
      <Back x={172} y={56} w={138} h={104} flap="#014a5d" />
      <Coin x={217} y={50} className="fx-bob" />
      <Coin x={265} y={50} className="fx-bob fx-bob--late" />
      <path d="M172 62 L241 100 L310 62 V156 a8 8 0 0 1 -8 8 H180 a8 8 0 0 1 -8 -8 Z" fill="#016078" />
      <text x="241" y="194" textAnchor="middle" fontSize="18" fill={INK}>Transport, daily</text>
    </>
  );
}

const bills = [
  { label: "Data", y: 38, icon: <path d="M-8 -14 H8 V14 H-8 Z M-2 9 H2" /> },
  { label: "Light", y: 110, icon: <path d="M-5 8 C-5 3 -10 1 -10 -5 a10 10 0 0 1 20 0 C10 1 5 3 5 8 Z M-4 14 H4" /> },
  { label: "DStv", y: 182, icon: <path d="M-14 -8 H14 V10 H-14 Z M-6 -15 L0 -8 L6 -15" /> }
];

function Bills() {
  return (
    <>
      {bills.map((bill) => (
        <path key={bill.label} d={`M104 112 L212 ${bill.y}`} stroke="#c5d2cb" strokeWidth="4" strokeDasharray="2 10" strokeLinecap="round" />
      ))}
      {bills.map((bill, index) => (
        <g
          key={bill.label}
          className="fx-pay"
          style={{ "--dx": "132px", "--dy": `${bill.y - 112}px`, "--i": index }}
        >
          <Coin x={80} y={112} />
        </g>
      ))}
      <Back x={4} y={70} w={108} h={84} flap="#028279" />
      <Front x={4} y={70} w={108} h={84} fill="#1cc4b9" label="Bills" />
      {bills.map((bill, index) => (
        <g key={bill.label}>
          <g className="fx-lit" style={{ "--i": index }}>
            <circle cx="222" cy={bill.y} r="30" fill="#d9fc62" />
            <g transform={`translate(222 ${bill.y})`} fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
              {bill.icon}
            </g>
          </g>
          <text x="264" y={bill.y + 6} fontSize="19" fill={INK}>{bill.label}</text>
        </g>
      ))}
    </>
  );
}

const rows = [
  { label: "Transport", status: "Open", fill: "#68e570", flap: "#2fae45", pill: "#d9fc62" },
  { label: "Rent", status: "Locked", fill: "#f0c9c1", flap: "#e0614b", pill: "#dfe6e2" },
  { label: "Family", status: "Sat", fill: "#ffc62e", flap: "#d99f0c", pill: "#c9ecf2" }
];

function Position() {
  return (
    <>
      <rect x="44" y="0" width="232" height="230" rx="24" fill={INK} />
      <rect x="53" y="9" width="214" height="212" rx="16" fill="#f6f8f5" />
      <rect x="140" y="16" width="40" height="7" rx="3.5" fill={INK} />
      {rows.map((row, index) => {
        const y = 34 + index * 60;
        return (
          <g key={row.label} className="fx-row" style={{ "--i": index }}>
            <rect x="62" y={y} width="196" height="50" rx="13" fill="#fff" stroke="#d5ddd6" strokeWidth="1.5" />
            <Sealed x={73} y={y + 14} w={32} h={23} fill={row.fill} flap={row.flap} />
            <text x="112" y={y + 31} fontSize="16" fill={INK}>{row.label}</text>
            <g className="fx-status" style={{ "--i": index }}>
              <rect x="182" y={y + 11} width="67" height="28" rx="14" fill={row.pill} />
              <text x="215.5" y={y + 30.5} textAnchor="middle" fontSize="15" fill={INK}>{row.status}</text>
            </g>
          </g>
        );
      })}
    </>
  );
}

const spent = [
  { label: "Transport", amount: "₦30K", width: 180, fill: "#68e570" },
  { label: "Family", amount: "₦20K", width: 120, fill: "#02a399" },
  { label: "Tithe", amount: "₦20K", width: 120, fill: "#016078" }
];

function History() {
  return (
    <>
      <clipPath id="fx-slot"><rect x="0" y="18" width="320" height="212" /></clipPath>
      <rect x="34" y="8" width="252" height="20" rx="10" fill={INK} />
      <g clipPath="url(#fx-slot)">
        <g className="fx-print">
          <path d="M54 18 H266 V206 l-13.25 10 l-13.25 -10 l-13.25 10 l-13.25 -10 l-13.25 10 l-13.25 -10 l-13.25 10 l-13.25 -10 l-13.25 10 l-13.25 -10 l-13.25 10 l-13.25 -10 l-13.25 10 l-13.25 -10 l-13.25 10 l-13.25 -10 Z" fill="#fff" />
          {spent.map((item, index) => {
            const y = 58 + index * 53;
            return (
              <g key={item.label}>
                <text x="70" y={y} fontSize="18" fill={INK}>{item.label}</text>
                <text x="250" y={y} textAnchor="end" fontSize="18" fill={INK}>{item.amount}</text>
                <rect x="70" y={y + 9} width={item.width} height="13" rx="6.5" fill={item.fill} className="fx-bar" style={{ "--i": index }} />
              </g>
            );
          })}
        </g>
      </g>
      <rect x="34" y="8" width="252" height="11" rx="5.5" fill={INK} />
    </>
  );
}

const draft = [
  { label: "Rent", share: "40%", fill: "#68e570", flap: "#2fae45" },
  { label: "Food", share: "35%", fill: "#1cc4b9", flap: "#028279" },
  { label: "Wedding", share: "25%", fill: "#ffc62e", flap: "#d99f0c" }
];

// The assistant only drafts a split while a budget is being set up. It never
// moves money, so this scene has no coins and ends on the person's own tap.
function Assistant() {
  return (
    <>
      <g className="fx-say">
        <path d="M58 2 H300 a18 18 0 0 1 18 18 V32 a18 18 0 0 1 -18 18 H296 l8 14 l-26 -14 H58 a18 18 0 0 1 -18 -18 V20 a18 18 0 0 1 18 -18 Z" fill="#d9fc62" />
        <text x="179" y="32" textAnchor="middle" fontSize="17.5" fill={INK}>There&apos;s a wedding this month</text>
      </g>
      {draft.map((item, index) => {
        const x = 4 + index * 108;
        return (
          <g key={item.label} className="fx-draft" style={{ "--i": index }}>
            <rect x={x + 1.5} y="75.5" width="93" height="67" rx="7" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="5 5" />
            <g className="fx-settle">
              <Sealed x={x} y={74} fill={item.fill} flap={item.flap} label={item.label} />
            </g>
            <text x={x + 48} y="168" textAnchor="middle" fontSize="18" fill="#fff">{item.share}</text>
          </g>
        );
      })}
      <g className="fx-tap">
        <rect x="80" y="184" width="160" height="42" rx="21" fill="#fff" />
        <text x="160" y="211" textAnchor="middle" fontSize="18" fill={INK}>Use this plan</text>
      </g>
    </>
  );
}

const features = [
  { tone: "lagoon", wide: true, title: "One envelope each.", text: "Every commitment holds its own money.", art: Envelopes },
  { tone: "lime", title: "They open on time.", text: "You pick the day and the hour.", art: Releases },
  { tone: "ink", title: "Essentials first.", text: "What's left is yours to enjoy.", art: Essentials },
  { tone: "mint", wide: true, title: "Your rules.", text: "Lock some. Let others flow.", art: Rules },
  { tone: "white", wide: true, title: "Bills have their own envelope.", text: "Data, light and DStv never touch your food money.", art: Bills },
  { tone: "lagoon", title: "See everything at once.", text: "Open, locked, or coming up.", art: Position },
  { tone: "yellow", title: "Know what it went on.", text: "Spending by purpose, not just by date.", art: History },
  { tone: "ink", wide: true, title: "Plan it with AI.", text: "Tell it what matters. It drafts the split. You decide.", art: Assistant }
];

function Panel({ tone, wide, title, text, art: Art, heading: Heading }) {
  const ref = useRef(null);
  const playing = useInView(ref, { amount: 0.35 });
  return (
    <li ref={ref} className={`fx fx--${tone}${wide ? " fx--wide" : ""}${playing ? " is-playing" : ""}`}>
      <div className="fx__copy">
        <Heading className="fx__title">{title}</Heading>
        <p className="fx__text">{text}</p>
      </div>
      <svg className="fx__art" viewBox="0 0 320 230" aria-hidden="true">
        <Art />
      </svg>
    </li>
  );
}

// The four the home page shows; its other sections already cover the rest.
const shortList = [Essentials, Rules, Bills, Position];

export default function FeatureScenes({ short = false }) {
  const shown = short ? features.filter((feature) => shortList.includes(feature.art)) : features;
  return (
    <ul className="fx-grid">
      {shown.map((feature) => (
        <Panel key={feature.title} heading={short ? "h3" : "h2"} {...feature} />
      ))}
    </ul>
  );
}
