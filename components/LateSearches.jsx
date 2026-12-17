"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";

// Late-night searches about money. Shown as a phone's search history,
// never commented on.
const searches = [
  { time: "11:48pm", text: "why is my money finishing so fast" },
  { time: "11:55pm", text: "how much of my money should go to rent" },
  { time: "12:07am", text: "how to save when money is small" },
  { time: "12:21am", text: "how to stop spending rent money" }
];

export default function LateSearches() {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.4, once: true });

  return (
    <figure
      ref={ref}
      className={`late${inView ? " is-playing" : ""}`}
      aria-label="A search history late at night: why is my money finishing so fast, how much of my money should go to rent, how to save when money is small, how to stop spending rent money."
    >
      <div className="late__phone" aria-hidden="true">
        <span className="late__bar">
          <span className="late__glass" />
          <span className="late__typing">how to make my money</span>
        </span>
        <span className="late__head">Recent</span>
        <ol>
          {searches.map((item, index) => (
            <li key={item.text} style={{ "--i": index }}>
              <span>{item.text}</span>
              <time>{item.time}</time>
            </li>
          ))}
        </ol>
      </div>
    </figure>
  );
}
