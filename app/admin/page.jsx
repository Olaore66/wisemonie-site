"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { adminApi, age, naira, useAdminSession, when } from "@/components/admin/adminClient";
import { AdminShell, Badge, Loading, NameCheck } from "@/components/admin/AdminShell";

const REFRESH_MS = 60000;

function needsWalletProviderReview(row) {
  const reason = String(row.lastError || "").toLowerCase();
  return ["PERMANENT_FAILURE", "SUPPORT_REVIEW_REQUIRED"].includes(row.status)
    || reason.includes("no record was found for this bvn")
    || reason.includes("bvn_record_not_found")
    || reason.includes("wallet_kyc_name_mismatch");
}

function needsVerifiedBvn(row) {
  return String(row.lastError || "").toLowerCase().includes("wallet_kyc_required");
}

function Tile({ label, count, tone, href }) {
  return (
    <a className={`ad-tile ad-tile--${count ? tone : "calm"}`} href={href}>
      <span className="ad-tile__count">{count ?? "—"}</span>
      <span className="ad-tile__label">{label}</span>
    </a>
  );
}

function HoldRows({ rows, extra, empty }) {
  if (!rows?.length) return <p className="ad-empty">{empty}</p>;
  return (
    <ul className="ad-rows">
      {rows.map((row) => (
        <li key={row.id}>
          <Link href={`/admin/reviews/${row.id}`} className="ad-row">
            <span className="ad-row__main">
              <strong>{row.customerName || `User ${row.userId}`}</strong>
              <span className="ad-muted">{naira(row.inflowTotal24h)} in 24h · held {age(row.hoursOpen)}</span>
            </span>
            <span className="ad-row__side">
              <NameCheck result={row.nameCheck} />
              {extra && extra(row)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function AdminDashboard() {
  const { session, signOut, guard } = useAdminSession();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [retrying, setRetrying] = useState(null);
  const [notice, setNotice] = useState("");
  const [purchases, setPurchases] = useState(null);

  const load = useCallback(async () => {
    try {
      setData(await adminApi("admin/aml/todos"));
      setError("");
    } catch (err) {
      if (!guard(err)) setError(err.message);
    }
    // On its own, so the payment reviews still show if this one fails.
    try {
      setPurchases((await adminApi("admin/payeelord/unclear")).length);
    } catch (err) {
      if (!guard(err)) setPurchases(null);
    }
  }, [guard]);

  useEffect(() => {
    if (!session) return undefined;
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [session, load]);

  async function retryWallet(row) {
    if (needsVerifiedBvn(row)) {
      setNotice(`Cannot retry user ${row.userId}: complete and verify their BVN details first.`);
      return;
    }
    const providerReviewNeeded = needsWalletProviderReview(row);
    let resolutionNote = "";
    if (providerReviewNeeded) {
      resolutionNote = window.prompt(
        `Rubies previously rejected this wallet opening. Retry only after Rubies or the KYC provider confirms the BVN issue is fixed. Enter the support confirmation or case reference for ${row.customerName || `user ${row.userId}`}:`
      ) || "";
      if (!resolutionNote.trim()) {
        setNotice(`No retry was sent for user ${row.userId}. Rubies must confirm the BVN issue is resolved first.`);
        return;
      }
    }
    const confirmed = window.confirm(
      providerReviewNeeded
        ? `Retry ${row.customerName || `user ${row.userId}`} only after the Rubies/KYC issue is resolved? The confirmation note will be saved for audit.`
        : `Before retrying wallet opening for ${row.customerName || `user ${row.userId}`}, confirm that you checked Rubies and no wallet exists for this user's BVN. WiseMonie will retry opening and linking the wallet.`
    );
    if (!confirmed) return;
    setRetrying(row.userId);
    setNotice("");
    try {
      const result = await adminApi(`admin/aml/wallets/${row.userId}/retry`, {
        method: "POST",
        body: { providerIssueResolved: providerReviewNeeded, resolutionNote: resolutionNote.trim() },
      });
      setNotice(`Wallet opened for ${row.customerName || `user ${row.userId}`}: ${result.accountNumber}.`);
      await load();
    } catch (err) {
      if (!guard(err)) setNotice(`Wallet retry not completed: ${err.message}`);
      await load();
    } finally {
      setRetrying(null);
    }
  }
  if (!session) return <Loading label="Checking your sign-in..." />;
  const counts = data?.counts || {};

  return (
    <AdminShell session={session} onSignOut={signOut}>
      <div className="ad-head">
        <div>
          <h1>To-dos</h1>
          <p className="ad-muted">Payment reviews and wallets that need someone. Refreshes every minute.</p>
        </div>
        <button type="button" className="ba-btn ba-btn--sm" onClick={load}>Refresh</button>
      </div>

      {error && <div className="ba-error">{error}</div>}
      {notice && <div className="ad-info">{notice}</div>}
      {!data && !error && <Loading />}

      {data && (
        <>
          <div className="ad-tiles">
            <Tile label="Tell Rubies" count={counts.informRubies} tone="danger" href="#tell-rubies" />
            <Tile label="Decide now" count={counts.reviewNow} tone="warn" href="#decide" />
            <Tile label="Waiting on customer" count={counts.waitingOnCustomer} tone="info" href="#waiting" />
            <Tile label="Airtime & data to check" count={purchases} tone="warn" href="/admin/purchases" />
            <Tile label="Wallets to fix" count={counts.walletsToFix} tone="warn" href="#wallets" />
            <Tile label="Frozen wallets" count={counts.frozenWallets} tone="info" href="#frozen" />
          </div>

          <div className="ad-columns">
            <section className="ad-card" id="tell-rubies">
              <h2>Tell Rubies</h2>
              <p className="ad-hint">Escalated cases. Send Rubies the case text, then mark it told.</p>
              <HoldRows rows={data.informRubies} empty="Nothing to send to Rubies."
                        extra={(row) => <Badge tone="danger">{row.escalatedAt ? `Escalated ${when(row.escalatedAt)}` : "Escalated"}</Badge>} />
            </section>

            <section className="ad-card" id="decide">
              <h2>Decide now</h2>
              <p className="ad-hint">The customer got in touch. Check their evidence, then release or escalate.</p>
              <HoldRows rows={data.reviewNow} empty="No cases waiting for a decision."
                        extra={(row) => <Badge tone="ok">Contacted {when(row.customerContactedAt)}</Badge>} />
            </section>

            <section className="ad-card" id="waiting">
              <h2>Waiting on customer</h2>
              <p className="ad-hint">No word yet. These escalate on their own when the time runs out.</p>
              <HoldRows rows={data.waitingOnCustomer} empty="No one to wait on."
                        extra={(row) => (
                          <Badge tone={row.hoursUntilEscalation <= 4 ? "warn" : "plain"}>
                            {row.hoursUntilEscalation}h left
                          </Badge>
                        )} />
            </section>

            <section className="ad-card" id="wallets">
              <h2>Wallets to fix</h2>
              <p className="ad-hint">Check Rubies for an existing wallet and confirm the BVN/KYC details are accepted. If Rubies says the BVN record is missing or names do not match, do not retry until Rubies confirms the record or identity was corrected. The retry endpoint enforces this and audits the confirmation.</p>
              {!data.walletsToFix?.length ? (
                <p className="ad-empty">No failed wallet openings.</p>
              ) : (
                <ul className="ad-rows">
                  {data.walletsToFix.map((row) => (
                    <li key={row.userId} className="ad-row ad-row--static">
                      <span className="ad-row__main">
                        <strong>{row.customerName || `User ${row.userId}`}</strong>
                        <span className="ad-muted">User {row.userId} · {row.email}</span>
                        <span className="ad-muted">Opening status: {row.status || "NOT_STARTED"} · Rubies checks: {row.reconciliationAttempts || 0}</span>
                        <span className="ad-reason">{row.lastError || "Reason not recorded"}</span>
                      </span>
                      <span className="ad-row__side">
                        <Badge tone={row.attempts >= 5 ? "danger" : "warn"}>{row.attempts} tries</Badge>
                        <button type="button" className="ba-btn ba-btn--sm"
                                disabled={retrying === row.userId || needsVerifiedBvn(row)}
                                onClick={() => retryWallet(row)}>
                          {retrying === row.userId ? "Trying..." : needsVerifiedBvn(row) ? "Verified BVN required" : needsWalletProviderReview(row) ? "Retry after provider confirms fix" : "Confirm no Rubies wallet & retry"}
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="ad-card" id="frozen">
              <h2>Frozen wallets</h2>
              <p className="ad-hint">Nothing can leave these until someone unfreezes them from the case.</p>
              {!data.frozenWallets?.length ? (
                <p className="ad-empty">No frozen wallets.</p>
              ) : (
                <ul className="ad-rows">
                  {data.frozenWallets.map((row) => (
                    <li key={row.userId} className="ad-row ad-row--static">
                      <span className="ad-row__main">
                        <strong>{row.customerName || `User ${row.userId}`}</strong>
                        <span className="ad-muted">{row.accountNumber} · {naira(row.balance)}</span>
                      </span>
                      <span className="ad-row__side"><Badge>Since {when(row.since)}</Badge></span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </AdminShell>
  );
}
