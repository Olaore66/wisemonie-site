"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const AUTOPLAY_MS = 6500;
const RESUME_AFTER_MS = 12000;

function Stars({ rating = 5 }) {
  return (
    <span className="impact-card__stars" aria-label={`Rated ${rating} out of 5`}>
      {Array.from({ length: 5 }, (_, index) => (
        <svg key={index} viewBox="0 0 20 20" aria-hidden="true" className={index < rating ? "is-on" : ""}>
          <path d="M10 1.6 12.4 7l5.9.5-4.5 3.8 1.4 5.7L10 14.2 4.8 17l1.4-5.7L1.7 7.5 7.6 7 10 1.6Z" />
        </svg>
      ))}
    </span>
  );
}

function Arrow({ left }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={left ? "M14.5 5.5 8 12l6.5 6.5" : "M9.5 5.5 16 12l-6.5 6.5"}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Puts the review's key phrase in a highlight, if it appears in the text. */
function Quote({ text, highlight }) {
  const at = highlight ? text.indexOf(highlight) : -1;
  if (at < 0) return <p className="impact-card__text">{text}</p>;
  return (
    <p className="impact-card__text">
      {text.slice(0, at)}
      <mark>{highlight}</mark>
      {text.slice(at + highlight.length)}
    </p>
  );
}

export default function ImpactCarousel({ reviews }) {
  const reduce = useReducedMotion();
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const resumeTimer = useRef(null);

  const cards = useCallback(() => Array.from(trackRef.current?.children ?? []), []);

  const goTo = useCallback(
    (index) => {
      const list = cards();
      if (!list.length) return;
      const target = (index + list.length) % list.length;
      const track = trackRef.current;
      track.scrollTo({
        left: list[target].offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft || 0),
        behavior: reduce ? "auto" : "smooth"
      });
      setActive(target);
    },
    [cards, reduce]
  );

  // A person used the controls: hold autoplay for a while, then carry on.
  const hold = useCallback(() => {
    setHeld(true);
    clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => setHeld(false), RESUME_AFTER_MS);
  }, []);

  useEffect(() => () => clearTimeout(resumeTimer.current), []);

  // Keep `active` in step with swipes and scrolls.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const left = track.scrollLeft;
        let best = 0;
        let bestDistance = Infinity;
        cards().forEach((card, index) => {
          const distance = Math.abs(card.offsetLeft - track.offsetLeft - left);
          if (distance < bestDistance) {
            bestDistance = distance;
            best = index;
          }
        });
        setActive(best);
      });
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      track.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [cards]);

  // Autoplay, only while visible, not hovered or focused, and motion allowed.
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.4 });
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  const running = !reduce && inView && !paused && !held && reviews.length > 1;

  useEffect(() => {
    if (!running) return undefined;
    const timer = setTimeout(() => goTo(active + 1), AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [running, active, goTo]);

  function onKeyDown(event) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      hold();
      goTo(active + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      hold();
      goTo(active - 1);
    }
  }

  return (
    <div
      className="impact"
      role="region"
      aria-roledescription="carousel"
      aria-label="What users say about Wisemonie"
      onKeyDown={onKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
    >
      <ul className="impact__track" ref={trackRef} onPointerDown={hold} onWheel={hold} tabIndex={0}>
        {reviews.map((review, index) => (
          <motion.li
            key={review.name}
            className={`impact-card impact-card--${(index % 3) + 1}${index === active ? " is-active" : ""}`}
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${reviews.length}`}
            initial={reduce ? false : { opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            transition={{ duration: reduce ? 0 : 0.7, ease: [0.22, 1, 0.36, 1], delay: reduce ? 0 : index * 0.12 }}
          >
            <blockquote>
              <span className="impact-card__mark" aria-hidden="true">“</span>
              <Stars rating={review.rating} />
              <Quote text={review.text} highlight={review.highlight} />
              <footer className="impact-card__who">
                <span className="impact-card__avatar" aria-hidden="true">
                  {review.initials}
                </span>
                <span>
                  <cite>{review.name}</cite>
                  <small>
                    {review.date} · Google Play review
                  </small>
                </span>
              </footer>
            </blockquote>
          </motion.li>
        ))}
      </ul>

      <div className="impact__controls">
        <button
          type="button"
          className="impact__arrow"
          aria-label="Previous review"
          onClick={() => {
            hold();
            goTo(active - 1);
          }}
        >
          <Arrow left />
        </button>
        <div className="impact__dots">
          {reviews.map((review, index) => (
            <button
              key={review.name}
              type="button"
              className={index === active ? "is-active" : ""}
              aria-label={`Show review ${index + 1}: ${review.name}`}
              aria-current={index === active ? "true" : undefined}
              onClick={() => {
                hold();
                goTo(index);
              }}
            >
              {index === active ? (
                <span
                  key={`${active}-${running}`}
                  className={`impact__timer${running ? " is-running" : ""}`}
                  style={{ animationDuration: `${AUTOPLAY_MS}ms` }}
                />
              ) : null}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="impact__arrow"
          aria-label="Next review"
          onClick={() => {
            hold();
            goTo(active + 1);
          }}
        >
          <Arrow />
        </button>
      </div>
    </div>
  );
}
