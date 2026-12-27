"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { adminApi, naira, useAdminSession, when } from "@/components/admin/adminClient";
import { AdminShell, Badge, Loading } from "@/components/admin/AdminShell";

const REFRESH_MS = 60000;
const STATUSES = ["", "AMOUNT_MISMATCH", "PENDING", "MANUAL_REVIEW", "MATCHED"];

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

  const load = useCallback(async (requestedStatus = status, requestedOffset = 0) => {
    try {
      const query = `${requestedStatus ? `?status=${encodeURIComponent(requestedStatus)}&` : "?"}limit=200&offset=${requestedOffset}`;
      const [cases, wallets, summary] = await Promise.all([
        adminApi(`admin/rubies/discovery/matches${query}`),
        adminApi("admin/rubies/discovery/wallets?limit=200"),
        adminApi("admin/rubies/discovery/audit-summary"),
      ]);
      setRows(cases);
      setInventory(wallets);
      setAuditSummary(summary);
      setOffset(requestedOffset);
      setError("");
    } catch (err) {
      if (!guard(err)) setError(err.message);
    }
  }, [guard, status]);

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
        <button type="button" className="ba-btn ba-btn--sm" onClick={load}>Refresh</button>
      </div>

      <div className="ad-toolbar">
        <label className="ad-muted" htmlFor="recon-status">Show</label>
        <select id="recon-status" value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUSES.map((value) => <option key={value || "all"} value={value}>{value || "All cases"}</option>)}
        </select>
        <button type="button" className="ba-btn ba-btn--sm" disabled={!!busy} onClick={() => run("page", "Transaction discovery")}>{busy === "page" ? "Discovering..." : "Discover transactions"}</button>
        <button type="button" className="ba-btn ba-btn--sm" disabled={!!busy} onClick={() => run("wallet-page", "Wallet inventory refresh")}>{busy === "wallet-page" ? "Refreshing..." : "Refresh Rubies wallets"}</button>
        <button type="button" className="ba-btn ba-btn--sm" disabled={!!busy} onClick={() => run("internal-page", "Internal operation scan")}>{busy === "internal-page" ? "Scanning..." : "Scan internal operations"}</button>
        <button type="button" className="ba-btn ba-btn--sm" onClick={() => { setStatus("AMOUNT_MISMATCH"); load("AMOUNT_MISMATCH", 0); }}>Load all mismatches</button>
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
      {auditSummary && <div className="ad-info">Inventory audit {auditSummary.fresh ? "fresh" : auditSummary.complete ? "stale" : "not completed"}{auditSummary.complete ? ` · last completed ${when(auditSummary.inventoryScan?.lastFullScanAt)}` : ""}. Coverage: {auditSummary.coverage?.local_wallets ?? 0} local wallets · {auditSummary.coverage?.mapped ?? 0} mapped · {auditSummary.coverage?.matched ?? 0} matched · {auditSummary.coverage?.mismatched ?? 0} mismatched · {auditSummary.coverage?.skipped_or_unmapped ?? 0} skipped/unmapped · {auditSummary.coverage?.pending_wallets ?? 0} pending.</div>}
      {rows && <div className="ad-info">Showing {rows.length} cases{mismatchCount ? ` · ${mismatchCount} amount mismatch${mismatchCount === 1 ? "" : "es"}` : ""}. Automatic repair remains disabled unless the backend incident-repair flag is enabled.</div>}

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
