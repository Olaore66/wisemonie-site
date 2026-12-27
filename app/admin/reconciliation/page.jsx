"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { adminApi, naira, useAdminSession, when } from "@/components/admin/adminClient";
import { AdminShell, Badge, Loading } from "@/components/admin/AdminShell";

const REFRESH_MS = 60000;
const STATUSES = ["", "AMOUNT_MISMATCH", "PENDING", "MANUAL_REVIEW", "MATCHED"];
const AUDIT_STATUSES = ["", "AMOUNT_MISMATCH", "MATCHED", "UNMAPPED", "DUPLICATE_INVENTORY_MAPPING", "ACCOUNT_MAPPING_MISMATCH", "CURRENCY_MAPPING_MISMATCH", "BALANCE_UNAVAILABLE", "PROVIDER_BALANCE_DISAGREEMENT"];

function tone(status) {
  if (status === "MATCHED") return "ok";
  if (status === "AMOUNT_MISMATCH") return "danger";
  if (status === "MANUAL_REVIEW") return "warn";
  return "plain";
}

function amount(value) {
  return value === null || value === undefined ? "—" : naira(value);
}

export default function ReconciliationPage() {
  const { session, signOut, guard } = useAdminSession();
  const [status, setStatus] = useState("AMOUNT_MISMATCH");
  const [rows, setRows] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");
  const [diagnosticUserId, setDiagnosticUserId] = useState("");
  const [diagnostic, setDiagnostic] = useState(null);
  const [diagnosticBusy, setDiagnosticBusy] = useState(false);
  const [offset, setOffset] = useState(0);
  const [auditSummary, setAuditSummary] = useState(null);
  const [walletAudit, setWalletAudit] = useState(null);
  const [walletAuditStatus, setWalletAuditStatus] = useState("");

  const load = useCallback(async (requestedStatus = status, requestedOffset = 0, requestedAuditStatus = walletAuditStatus) => {
    try {
      const query = `${requestedStatus ? `?status=${encodeURIComponent(requestedStatus)}&` : "?"}limit=200&offset=${requestedOffset}`;
      const auditQuery = `${requestedAuditStatus ? `?status=${encodeURIComponent(requestedAuditStatus)}&` : "?"}limit=200&offset=0`;
      const [cases, wallets, summary, audit] = await Promise.all([
        adminApi(`admin/rubies/discovery/matches${query}`),
        adminApi("admin/rubies/discovery/wallets?limit=200"),
        adminApi("admin/rubies/discovery/audit-summary"),
        adminApi(`admin/rubies/discovery/wallet-audit${auditQuery}`),
      ]);
      setRows(cases);
      setInventory(wallets);
      setAuditSummary(summary);
      setWalletAudit(audit);
      setOffset(requestedOffset);
      setError("");
    } catch (err) {
      if (!guard(err)) setError(err.message);
    }
  }, [guard, status, walletAuditStatus]);

  useEffect(() => {
    if (!session) return undefined;
    setRows(null);
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [session, load]);

  async function run(action, label) {
    setBusy(action);
    setNotice("");
    try {
      const result = await adminApi(`admin/rubies/discovery/${action}`, { method: "POST" });
      setNotice(`${label} complete${result?.checkpointAdvanced === false ? " (no new page was available)" : ""}.`);
      await load();
    } catch (err) {
      if (!guard(err)) setNotice(`Could not ${label.toLowerCase()}: ${err.message}`);
    } finally {
      setBusy("");
    }
  }

  async function inspectRepair() {
    const userId = diagnosticUserId.trim();
    if (!/^\d+$/.test(userId)) {
      setNotice("Enter a numeric user ID first.");
      return;
    }
    setDiagnosticBusy(true);
    setNotice("");
    try {
      setDiagnostic(await adminApi(`admin/rubies/discovery/repair-status/${userId}`));
    } catch (err) {
      if (!guard(err)) setNotice(`Could not load repair status: ${err.message}`);
    } finally {
      setDiagnosticBusy(false);
    }
  }

  async function repairUser() {
    const userId = diagnosticUserId.trim();
    if (!/^\d+$/.test(userId)) { setNotice("Enter a numeric user ID first."); return; }
    setDiagnosticBusy(true); setNotice("");
    try {
      const result = await adminApi(`admin/rubies/discovery/repair/${userId}`, { method: "POST" });
      setDiagnostic(result.diagnostics || result);
      setNotice(`Repair check completed: ${result.result || "—"}.`);
      await load();
    } catch (err) {
      if (!guard(err)) setNotice(`Could not repair user: ${err.message}`);
    } finally { setDiagnosticBusy(false); }
  }

  const mismatchCount = useMemo(() => (rows || []).filter((r) => r.status === "AMOUNT_MISMATCH").length, [rows]);
  if (!session) return <Loading label="Checking your sign-in..." />;

  return (
    <AdminShell session={session} onSignOut={signOut}>
      <div className="ad-head">
        <div>
          <h1>Rubies reconciliation</h1>
          <p className="ad-muted">Provider-ledger evidence versus WiseMonie liabilities. Mismatches are repaired by the backend worker only after a fresh Rubies balance check and pending-operation safety checks.</p>
        </div>
        <button type="button" className="ba-btn ba-btn--sm" onClick={() => load()}>Refresh</button>
      </div>

      <div className="ad-toolbar">
        <label className="ad-muted" htmlFor="recon-status">Show</label>
        <select id="recon-status" value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUSES.map((value) => <option key={value || "all"} value={value}>{value || "All cases"}</option>)}
        </select>
        <button type="button" className="ba-btn ba-btn--sm" disabled={!!busy} onClick={() => run("page", "Transaction discovery")}>{busy === "page" ? "Discovering..." : "Discover transactions"}</button>
        <button type="button" className="ba-btn ba-btn--sm" disabled={!!busy} onClick={() => run("wallet-page", "Wallet inventory refresh")}>{busy === "wallet-page" ? "Refreshing..." : "Refresh Rubies wallets"}</button>
        <button type="button" className="ba-btn ba-btn--sm" disabled={!!busy} onClick={() => run("internal-page", "Internal operation scan")}>{busy === "internal-page" ? "Scanning..." : "Scan internal operations"}</button>
        <button type="button" className="ba-btn ba-btn--sm" onClick={() => { setStatus("AMOUNT_MISMATCH"); setWalletAuditStatus("AMOUNT_MISMATCH"); }}>Load all mismatches</button>
      </div>

      <div className="ad-toolbar" style={{ marginTop: 12 }}>
        <label className="ad-muted" htmlFor="repair-user-id">Repair diagnostics</label>
        <input id="repair-user-id" inputMode="numeric" value={diagnosticUserId}
          onChange={(e) => setDiagnosticUserId(e.target.value)} placeholder="User ID (e.g. 252)" />
        <button type="button" className="ba-btn ba-btn--sm" disabled={diagnosticBusy}
          onClick={inspectRepair}>{diagnosticBusy ? "Checking..." : "Check repair status"}</button>
        <button type="button" className="ba-btn ba-btn--sm" disabled={diagnosticBusy || !/^\d+$/.test(diagnosticUserId.trim())}
          onClick={repairUser}>Repair this user</button>
      </div>
      {diagnostic && <section className="ad-card" style={{ marginTop: 12 }}>
        <h2>User {diagnostic.userId} repair status</h2>
        <p className="ad-hint">Eligibility: <strong>{diagnostic.eligibility || "—"}</strong></p>
        <div className="ad-info">Repair flag: {String(diagnostic.incidentRepairEnabled)} · Runtime role: {diagnostic.runtimeRole || "—"} · Worker jobs: {String(diagnostic.workerJobsEnabled)}</div>
        <pre style={{ whiteSpace: "pre-wrap", overflowX: "auto", marginTop: 12 }}>{JSON.stringify(diagnostic, null, 2)}</pre>
      </section>}

      {notice && <div className="ad-info">{notice}</div>}
      {error && <div className="ba-error">{error}</div>}
      {auditSummary && <div className="ad-info">Inventory audit {auditSummary.fresh ? "fresh" : auditSummary.complete ? "stale" : "not completed"}{auditSummary.complete ? ` · last completed ${when(auditSummary.inventoryScan?.lastFullScanAt)}` : ""}. Coverage: {auditSummary.coverage?.local_wallets ?? 0} local wallets · {auditSummary.coverage?.mapped ?? 0} mapped · {auditSummary.coverage?.matched ?? 0} matched · {auditSummary.coverage?.mismatched ?? 0} amount mismatches · {auditSummary.coverage?.skipped_or_unmapped ?? 0} unmapped · {auditSummary.coverage?.pending_wallets ?? 0} pending/held · {auditSummary.coverage?.suspense_wallets ?? 0} suspense review · {auditSummary.coverage?.stale_wallets ?? 0} stale snapshots.</div>}
      {rows && <div className="ad-info">Showing {rows.length} reconciliation cases{mismatchCount ? ` · ${mismatchCount} amount mismatch case${mismatchCount === 1 ? "" : "s"}` : ""}. Use the account audit below for every wallet, including pending and manual-review differences.</div>}

      {!rows && !error && <Loading />}
      {rows && !rows.length && <p className="ad-empty">No reconciliation cases match this filter.</p>}
      {rows && rows.length > 0 && (
        <div className="ba-table-wrap">
          <table className="ba-table ad-table">
            <thead><tr><th>Updated</th><th>Status</th><th>User</th><th>Rubies account</th><th>Provider reference</th><th className="num">Rubies</th><th className="num">WiseMonie</th><th>Issue</th></tr></thead>
            <tbody>{rows.map((row) => (
              <tr key={row.id}>
                <td className="ad-nowrap">{when(row.updatedAt)}<span className="ad-sub">Case #{row.id}</span></td>
                <td><Badge tone={tone(row.status)}>{row.status}</Badge></td>
                <td>{row.userName || "Name unavailable"}<span className="ad-sub">ID {row.userId ?? "—"} · {row.userEmail || "Email unavailable"}</span></td>
                <td>{row.providerAccountReference || "—"}<span className="ad-sub">{row.caseKey}</span></td>
                <td>{row.providerReference || row.internalReference || "—"}</td>
                <td className="num">{amount(row.providerAmount)}</td>
                <td className="num">{amount(row.internalAmount)}</td>
                <td className="ad-reason">{row.details || "—"}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      {rows?.length === 200 && <div className="ad-toolbar"><button type="button" className="ba-btn ba-btn--sm" onClick={() => load(status, offset + 200)}>Load next 200 cases</button></div>}

      {walletAudit && <section className="ad-card" style={{ marginTop: 16 }}>
        <h2>Full Rubies account audit</h2>
        <p className="ad-hint">This compares each customer wallet, budget allocation, savings balance, and fee reserve with the last Rubies inventory snapshot. The safety status shows why a mismatch may still need review. A repair performs a fresh balance enquiry before changing records.</p>
        <div className="ad-toolbar"><label className="ad-muted" htmlFor="wallet-audit-status">Audit status</label><select id="wallet-audit-status" value={walletAuditStatus} onChange={(e) => setWalletAuditStatus(e.target.value)}>
          {AUDIT_STATUSES.map((value) => <option key={value || "all-audit"} value={value}>{value || "All wallets"}</option>)}
        </select></div>
        <div className="ad-info">{walletAudit.total} accounts · page {Math.floor(walletAudit.offset / walletAudit.limit) + 1} · {auditSummary?.fresh ? "fresh completed scan" : "scan is incomplete or stale"}</div>
        <div className="ba-table-wrap"><table className="ba-table ad-table">
          <thead><tr><th>User</th><th>Audit status</th><th>Repair safety</th><th>Rubies account</th><th className="num">Rubies available</th><th className="num">Rubies ledger</th><th className="num">WiseMonie total</th><th className="num">Difference</th><th>Pending / suspense</th><th>Observed</th></tr></thead>
          <tbody>{walletAudit.items.map((row) => <tr key={row.walletId}>
            <td>{row.userName || "Name unavailable"}<span className="ad-sub">ID {row.userId} · {row.userEmail || "Email unavailable"}</span></td>
            <td><Badge tone={row.auditStatus === "MATCHED" ? "ok" : row.auditStatus === "AMOUNT_MISMATCH" ? "danger" : "warn"}>{row.auditStatus}</Badge></td>
            <td><Badge tone={row.safetyStatus === "NO_REPAIR_NEEDED" ? "ok" : row.safetyStatus === "FRESH_PROVIDER_CHECK_REQUIRED" ? "warn" : "plain"}>{row.safetyStatus}</Badge></td>
            <td>{row.accountNumber || "—"}<span className="ad-sub">{row.mappingStatus || "NO INVENTORY MAPPING"}</span></td>
            <td className="num">{amount(row.providerAvailableBalance)}</td><td className="num">{amount(row.providerLedgerBalance)}</td>
            <td className="num">{amount(row.internalTotal)}</td><td className="num">{amount(row.difference)}</td><td>{row.pending ? "Pending operation" : row.held ? `Held ${amount(row.held)}` : "No pending"}<span className="ad-sub">Suspense evidence: {row.suspenseCount}</span></td><td>{when(row.observedAt)}</td>
          </tr>)}</tbody>
        </table></div>
        {walletAudit.offset + walletAudit.items.length < walletAudit.total && <div className="ad-toolbar"><button type="button" className="ba-btn ba-btn--sm" onClick={async () => {
          const nextOffset = walletAudit.offset + walletAudit.limit;
          try { const auditFilter = walletAuditStatus ? `&status=${encodeURIComponent(walletAuditStatus)}` : ""; setWalletAudit(await adminApi(`admin/rubies/discovery/wallet-audit?limit=${walletAudit.limit}&offset=${nextOffset}${auditFilter}`)); }
          catch (err) { if (!guard(err)) setNotice(`Could not load next audit page: ${err.message}`); }
        }}>Load next {walletAudit.limit} accounts</button></div>}
      </section>}

      {inventory && <section className="ad-card" style={{ marginTop: 16 }}>
        <h2>Latest Rubies wallet inventory</h2>
        <p className="ad-hint">This is the last provider snapshot. The repair worker does a fresh balance enquiry immediately before changing a customer wallet.</p>
        {!inventory.length ? <p className="ad-empty">No provider wallet snapshots yet.</p> : (
          <div className="ba-table-wrap"><table className="ba-table ad-table"><thead><tr><th>Account</th><th>Status</th><th className="num">Provider balance</th><th>Observed</th></tr></thead><tbody>
            {inventory.slice(0, 50).map((wallet) => <tr key={wallet.inventoryKey || wallet.accountNumber}><td>{wallet.accountNumber || wallet.providerAccountId || "—"}</td><td><Badge tone={wallet.mappingStatus === "MATCHED" ? "ok" : "plain"}>{wallet.mappingStatus || wallet.providerStatus || "—"}</Badge></td><td className="num">{amount(wallet.providerAvailableBalance ?? wallet.providerLedgerBalance)}</td><td>{when(wallet.lastSeenAt)}</td></tr>)}
          </tbody></table></div>
        )}
      </section>}
    </AdminShell>
  );
}
