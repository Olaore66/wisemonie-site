// Plain module (no "use client") so server and client components can both
// build Play links.
export const PLAY_BASE = "https://play.google.com/store/apps/details?id=com.wisemonie";

// Google Play passes `referrer` through to the install, so each placement's
// installs can be told apart in the Play Console.
export function playUrl(placement) {
  const referrer = `utm_source=wisemonie_site&utm_medium=${placement}`;
  return `${PLAY_BASE}&referrer=${encodeURIComponent(referrer)}`;
}
