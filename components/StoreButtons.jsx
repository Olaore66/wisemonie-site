"use client";

import { useState } from "react";
import { track } from "@vercel/analytics";
import IosWaitlistDialog from "@/components/IosWaitlistDialog";
import { playUrl } from "@/data/store";

export function trackDownload(store, placement) {
  track("download_click", { store, placement });
}

export default function StoreButtons({ layout = "row", placement = "page", qr = false }) {
  const [iosOpen, setIosOpen] = useState(false);

  return (
    <>
      <div className={`store-buttons store-buttons--${layout}${qr ? " store-buttons--qr" : ""}`}>
        <a
          href={playUrl(placement)}
          className="store-badge store-badge--play"
          target="_blank"
          rel="noopener"
          aria-label="Get Wisemonie on Google Play"
          onClick={() => trackDownload("android", placement)}
        >
          <img src="/images/google-play-badge.png" alt="" />
        </a>

        <button
          type="button"
          className="iphone-btn"
          onClick={() => {
            trackDownload("iphone_web", placement);
            setIosOpen(true);
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M10.5 18.5h3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <span className="iphone-btn__long">
            <small>On iPhone? No download needed</small>
            Use the web app
          </span>
          <span className="iphone-btn__short">
            <small>No download needed</small>
            iPhone web app
          </span>
        </button>

        {qr ? (
          <div className="store-qr" aria-hidden="true">
            <img src="/images/brand/play-qr.svg" alt="" width="84" height="84" />
            <p>
              <strong>On a laptop?</strong>
              Scan with your Android phone to install.
            </p>
          </div>
        ) : null}
      </div>

      <IosWaitlistDialog open={iosOpen} onClose={() => setIosOpen(false)} />
    </>
  );
}
