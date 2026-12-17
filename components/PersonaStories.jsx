"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useInView } from "framer-motion";

// Each person's story in four beats: what they recognise, what it quietly
// costs (shown as a plain bank alert, never said), the envelopes that fix it,
// and the features doing the work. Everything named here exists in the app.
const INK = "#06221f";
const CAST = {
  Rent: ["#68e570", "#2fae45"],
  Family: ["#f6f8f5", "#b9c7c1"],
  Food: ["#d9fc62", "#a9cc2f"],
  Transport: ["#1cc4b9", "#028279"],
  "Date night": ["#ff9a86", "#e0614b"]
};
const OTHERS = [
  ["#ffc62e", "#d99f0c"],
  ["#c9ecf2", "#7fc3d1"],
  ["#ffe08a", "#e0b23a"],
  ["#b9f5be", "#6fcf7a"]
];

const people = [
  {
    key: "salary",
    tab: "Salary earners",
    see: "Before it lands, it's already spent in your head.",
    alert: { when: "26th", kind: "Debit", what: "Aso ebi", amount: "₦12,000", balance: "₦71,000" },
    after: "Rent ₦80,000 · due on the 30th",
    fix: "Rent locks till the 30th. The rest opens on a clock.",
    envelopes: [
      { label: "Rent", tag: "30th", lock: true },
      { label: "Transport", tag: "7am" },
      { label: "Family", tag: "Sat" },
      { label: "Food", tag: "Daily" }
    ],
    tools: ["Locks", "Scheduled releases", "Essentials first"]
  },
  {
    key: "student",
    tab: "Students",
    see: "The allowance has to last till the next one.",
    alert: { when: "Week 3", kind: "Debit", what: "Birthday outing", amount: "₦9,500", balance: "₦6,500" },
    after: "Next allowance · in 5 weeks",
    fix: "Food money opens a little every morning, so week 8 still has some.",
    envelopes: [
      { label: "Food", tag: "Daily" },
      { label: "Data", tag: "Mon" },
      { label: "Transport", tag: "Daily" },
      { label: "Fees", tag: "Due", lock: true }
    ],
    tools: ["Daily releases", "Data from its own envelope", "See everything at once"]
  },
  {
    key: "freelance",
    tab: "Freelancers",
    see: "Some months are big. Some are quiet.",
    alert: { when: "This month", kind: "Credit", what: "Client payment", amount: "₦450,000", balance: "₦512,000", credit: true },
    after: "Next client payment · not booked yet",
    fix: "A big month fills the envelopes. Every week after gets its share.",
    envelopes: [
      { label: "Rent", tag: "Due", lock: true },
      { label: "This week", tag: "Weekly" },
      { label: "Emergency", tag: "", lock: true },
      { label: "Family", tag: "Sat" }
    ],
    tools: ["Any income", "Weekly releases", "Plan it with AI"]
  },
  {
    key: "business",
    tab: "Business owners",
    see: "Shop money and house money are in one account.",
    alert: { when: "Saturday", kind: "Debit", what: "School fees", amount: "₦85,000", balance: "₦40,000" },
    after: "Buying goods · Monday · ₦120,000",
    fix: "Shop money stays shop money. House money gets its own.",
    envelopes: [
      { label: "Goods", tag: "Mon" },
      { label: "Shop rent", tag: "Due", lock: true },
      { label: "House", tag: "Daily" },
      { label: "School fees", tag: "Term", lock: true }
    ],
    tools: ["Separate envelopes", "Spending by purpose", "Locks"]
  },
  {
    key: "couple",
    tab: "Couples",
    see: "Two people. One plan. Two ideas of “we can afford it”.",
    alert: { when: "Friday", kind: "Debit", what: "Dinner and a movie", amount: "₦35,000", balance: "₦58,000" },
    after: "Rent share · due next Friday",
    fix: "Agree once. The envelopes hold what you agreed.",
    envelopes: [
      { label: "Rent", tag: "Due", lock: true },
      { label: "Food", tag: "Weekly" },
      { label: "Date night", tag: "Fri" },
      { label: "Family", tag: "Sat" }
    ],
    tools: ["See everything at once", "Essentials first", "Plan it with AI"]
  }
];

function Lock({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-3.5 -1 V-4 a3.5 3.5 0 0 1 7 0 V-1" fill="none" stroke="#d9fc62" strokeWidth="2" />
      <rect x="-5.5" y="-1.5" width="11" height="9" rx="2" fill="#d9fc62" />
    </g>
  );
}

function Envelopes({ items }) {
  let spare = 0;
  return (
    <svg className="who__art" viewBox="0 0 320 146" aria-hidden="true">
      {items.map((item, index) => {
        const x = 4 + index * 80;
        const [fill, flap] = CAST[item.label] || OTHERS[spare++ % OTHERS.length];
        const mid = x + 36;
        return (
          <g key={item.label} className="who__env" style={{ "--i": index }}>
            <g className="who__tag">
              {item.lock ? (
                <>
                  <rect x={x + 6} y="0" width="60" height="26" rx="13" fill={INK} />
                  <Lock x={item.tag ? x + 22 : mid} y={12} />
                  {item.tag && (
                    <text x={mid + 8} y="18" textAnchor="middle" fontSize="13" fill="#d9fc62">{item.tag}</text>
                  )}
                </>
              ) : (
                <text x={mid} y="18" textAnchor="middle" fontSize="14" fill={INK}>{item.tag}</text>
              )}
            </g>
            <circle cx={mid} cy="47" r="11" fill="#ffc62e" stroke={INK} strokeWidth="2" className="who__coin" />
            <rect x={x} y="50" width="72" height="54" rx="7" fill={fill} />
            <path d={`M${x + 3} 53 L${mid} 77 L${x + 69} 53 Z`} fill={flap} stroke={flap} strokeWidth="4" strokeLinejoin="round" />
            <text x={mid} y="128" textAnchor="middle" fontSize={item.label.length > 8 ? 12.5 : 15} fill={INK}>{item.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Story({ person, playing }) {
  const { alert } = person;
  return (
    <div className={`who__story${playing ? " is-playing" : ""}`}>
      <p className="who__see">{person.see}</p>

      <ol className="who__beats">
        <li className="who__beat who__beat--alert">
          <span className="who__step">Quietly</span>
          <div className="who__alert">
            <span className="who__alert-top">
              <strong>{alert.kind} alert</strong>
              <span>{alert.when}</span>
            </span>
            <span className={`who__alert-amt${alert.credit ? " is-credit" : ""}`}>
              {alert.credit ? "+" : "−"}{alert.amount}
            </span>
            <span className="who__alert-what">{alert.what}</span>
            <span className="who__alert-bal">Balance {alert.balance}</span>
          </div>
          <p className="who__after">{person.after}</p>
        </li>

        <li className="who__beat who__beat--fix">
          <span className="who__step">The fix</span>
          <Envelopes items={person.envelopes} />
          <p>{person.fix}</p>
        </li>

        <li className="who__beat who__beat--tools">
          <span className="who__step">What does it</span>
          <ul>
            {person.tools.map((tool) => (
              <li key={tool}>{tool}</li>
            ))}
          </ul>
          <Link href="/features">See the features</Link>
        </li>
      </ol>
    </div>
  );
}

export default function PersonaStories() {
  const ref = useRef(null);
  const seen = useInView(ref, { amount: 0.3 });
  const [active, setActive] = useState(0);
  const tabsRef = useRef(null);

  // Keep the chosen tab in view in the sideways-scrolling row on phones,
  // without moving the page up or down.
  const choose = (index) => {
    setActive(index);
    const row = tabsRef.current;
    const tab = row?.children[index];
    if (row && tab && row.scrollWidth > row.clientWidth) {
      row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
    }
  };

  return (
    <section className="who" ref={ref} aria-labelledby="who-pick">
      <h2 id="who-pick">Which one sounds like you?</h2>
      <div className="who__tabs" role="tablist" aria-label="Who it's for" ref={tabsRef}>
        {people.map((person, index) => (
          <button
            key={person.key}
            type="button"
            role="tab"
            id={`who-tab-${person.key}`}
            aria-selected={index === active}
            aria-controls={`who-panel-${person.key}`}
            tabIndex={index === active ? 0 : -1}
            onClick={() => choose(index)}
            onKeyDown={(event) => {
              const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
              if (!step) return;
              event.preventDefault();
              const next = (active + step + people.length) % people.length;
              choose(next);
              document.getElementById(`who-tab-${people[next].key}`)?.focus();
            }}
          >
            {person.tab}
          </button>
        ))}
      </div>
      {people.map((person, index) => (
        <div
          key={person.key}
          role="tabpanel"
          id={`who-panel-${person.key}`}
          aria-labelledby={`who-tab-${person.key}`}
          hidden={index !== active}
        >
          {index === active && <Story person={person} playing={seen} />}
        </div>
      ))}
    </section>
  );
}
