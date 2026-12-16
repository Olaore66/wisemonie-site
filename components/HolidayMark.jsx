"use client";

import { useEffect, useState } from "react";
import { cap, confetti, look, setTabIcon } from "@/lib/holiday";

// Puts the holiday look on the mark in the header logo and on the tab icon:
// a Santa cap 15-31 Dec, confetti 1-4 Jan (Lagos time), nothing otherwise.
// ?holiday=cap or ?holiday=confetti previews a look on any day.
export default function HolidayMark({ pathname }) {
  const [which, setWhich] = useState("none");

  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("holiday");
    const w = ["cap", "confetti", "none"].includes(asked) ? asked : look();
    setWhich(w);
    setTabIcon(w);
  }, [pathname]);

  if (which === "none") return null;
  // logo2.svg is 3020 x 651 with the mark at its left, 26 units down.
  const art = which === "cap" ? cap() : confetti();
  return (
    <svg
      className="brand-holiday"
      viewBox="0 0 3020 651"
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: `<g transform="translate(0 26)">${art}</g>` }}
    />
  );
}
