"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { adminApi, age, naira, useAdminSession, when } from "@/components/admin/adminClient";
import { AdminShell, Badge, Loading } from "@/components/admin/AdminShell";

const REFRESH_MS = 60000;

const NETWORKS = { AIRTEL: "Airtel", GLO: "Glo", "9MOBILE": "9mobile" };
const whatWasBought = (p) => `${NETWORKS[p.network] || p.network || ""} ${p.type === "DATA" ? "data" : "airtime"}`.trim();

/** Hours since the purchase. The server's times are Lagos time. */
function hoursSince(value) {
  const [y, mo, d, h = 0, mi = 0] = Array.isArray(value) ? value : String(value).split(/\D/).map(Number);
  const hours = (Date.now() - Date.UTC(y, mo - 1, d, h - 1, mi)) / 3600000;
  return Number.isFinite(hours) ? Math.max(0, Math.floor(hours)) : null;
}

function Copy({ value, label }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* the text can still be selected by hand */ }
  }
  return <button type="button" className="pu-copy" onClick={copy} aria-label={`Copy ${label}`}>{copied ? "Copied" : "Copy"}</button>;
}

function Purchase({ row, onChoose }) {
  const hours = hoursSince(row.createdAt);
  return (
    <li className="ad-card">
      <div className="pu-top">
        <h2>{naira(row.amountCharged)} {whatWasBought(row)}</h2>
        <Badge tone={hours >= 24 ? "danger" : "warn"}>Waiting {age(hours)}</Badge>
      </div>
      <dl className="ad-facts">
        <div><dt>Phone number</dt><dd>{row.mobileNumber}<Copy value={row.mobileNumber} label="phone number" /></dd></div>
        <div><dt>Bought</dt><dd>{when(row.createdAt)}</dd></div>
        <div>
          <dt>Payeelord ID</dt>
          <dd>
            {row.payeelordTransactionId
              ? <>{row.payeelordTransactionId}<Copy value={row.payeelordTransactionId} label="Payeelord ID" /></>
              : "None. Search by phone number and time."}
          </dd>
        </div>
        <div><dt>Our reference</dt><dd>{row.reference}<Copy value={row.reference} label="our reference" /></dd></div>
      </dl>
      <details className="pu-raw">
        <summary>What Payeelord told us</summary>
        <pre className="ad-pre">{row.payeelordAnswer || "No answer reached us."}</pre>
        {row.reason && <p className="ad-hint">{row.reason}</p>}
      </details>
      <div className="pu-buttons">
        <button type="button" className="ba-btn ba-btn--sm" onClick={() => onChoose(row, true)}>It was sent</button>
        <button type="button" className="ba-btn ba-btn--sm ba-btn--danger" onClick={() => onChoose(row, false)}>Refund the customer</button>
      </div>
    </li>
  );
}

export default function PurchasesPage() {
  const { session, signOut, guard } = useAdminSession();
  const [rows, setRows] = useState(null);
  const [choice, setChoice] = useState(null); // { row, delivered }
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const busy = useRef(false); // a quick second click must not send it again
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    try {
      setRows(await adminApi("admin/payeelord/unclear"));
      setError("");
    } catch (err) {
      if (!guard(err)) setError(err.message);
    }
  }, [guard]);

  useEffect(() => {
    if (!session) return undefined;
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [session, load]);

  function choose(row, delivered) {
    setChoice({ row, delivered });
    setChecked(false);
    setNotice("");
  }

  async function settle() {
    if (busy.current) return;
    busy.current = true;
    const { row, delivered } = choice;
    setSaving(true);
    let failed = "";
    try {
      const res = await adminApi(
        `admin/payeelord/settle/${encodeURIComponent(row.reference)}?delivered=${delivered}`, { method: "POST" });
      setNotice(!res.changed ? "Someone already settled this one, so nothing changed."
        : delivered ? `Marked as sent. ${row.mobileNumber} got the ${whatWasBought(row)}.`
          : `${naira(row.amountCharged)} went back to the customer.`);
    } catch (err) {
      if (guard(err)) return;
      failed = err.message;
    } finally {
      busy.current = false;
      setSaving(false);
      setChoice(null);
    }
    await load();
    if (failed) setError(failed);
  }

  if (!session) return <Loading label="Checking your sign-in..." />;

  return (
    <AdminShell session={session} onSignOut={signOut}>
      <div className="ad-head">
        <div>
          <h1>Airtime and data to check</h1>
          <p className="ad-muted">
            Payeelord did not say clearly if these were sent. The customer&apos;s money is held until you decide.
          </p>
        </div>
        <button type="button" className="ba-btn ba-btn--sm" onClick={load}>Refresh</button>
      </div>

      {notice && <div className="ad-info" role="status">{notice}</div>}
      {error && <div className="ba-error" role="alert">{error}</div>}
      {!rows && !error && <Loading />}
      {rows && (rows.length === 0
        ? <p className="ad-empty">Nothing to check. Every purchase has a clear result.</p>
        : <ul className="ad-rows pu-list">{rows.map((row) => <Purchase key={row.reference} row={row} onChoose={choose} />)}</ul>)}

      {choice && (
        <div className="nt-dialog" role="dialog" aria-modal="true" aria-labelledby="pu-title"
             onKeyDown={(e) => { if (e.key === "Escape" && !saving) setChoice(null); }}>
          <div className="nt-dialog__card">
            <h3 id="pu-title">
              {choice.delivered ? "Mark as sent?" : `Refund ${naira(choice.row.amountCharged)}?`}
            </h3>
            <p className="ad-muted">
              {naira(choice.row.amountCharged)} {whatWasBought(choice.row)} for {choice.row.mobileNumber}.{" "}
              {choice.delivered
                ? "The customer pays for it, and we tell them it was sent."
                : "The money goes back to the customer, and we tell them it was not sent."}
            </p>
            <label className="pu-check">
              <input type="checkbox" checked={checked} disabled={saving} autoFocus
                     onChange={(e) => setChecked(e.target.checked)} />
              {choice.delivered
                ? "I looked on Payeelord, and it was sent."
                : "I looked on Payeelord, and it was not sent."}
            </label>
            <p className="nt-dialog__warn">This can&apos;t be undone.</p>
            <div className="nt-actions">
              <button type="button" className="ba-btn" disabled={saving} onClick={() => setChoice(null)}>Cancel</button>
              <button type="button" className={`ba-btn ${choice.delivered ? "ba-btn--primary" : "ba-btn--danger"}`}
                      disabled={saving || !checked} onClick={settle}>
                {saving ? "Saving..." : choice.delivered ? "Mark as sent" : "Refund"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
