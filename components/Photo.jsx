"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

/**
 * A photo that wipes open from the bottom when it scrolls into view, settles
 * from a slight zoom, then drifts a little with the page (parallax).
 * Children are laid over the photo (cards, clock faces).
 */
export default function Photo({ src, alt = "", className = "", position = "center", priority = false, children }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], ["-5%", "5%"]);

  return (
    <motion.figure
      ref={ref}
      className={`photo ${className}`}
      initial={reduce ? false : { clipPath: "inset(18% 0% 0% 0% round 20px)", opacity: 0.4 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0% round 20px)", opacity: 1 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: reduce ? 0 : 1.1, ease: EASE }}
    >
      <motion.img
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        style={{ objectPosition: position, y: reduce ? 0 : drift }}
        initial={reduce ? false : { scale: 1.16 }}
        whileInView={{ scale: 1.1 }}
        viewport={{ once: true }}
        transition={{ duration: reduce ? 0 : 1.6, ease: EASE }}
      />
      {children}
    </motion.figure>
  );
}
