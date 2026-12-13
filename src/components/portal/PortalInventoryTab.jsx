import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, PackagePlus, ShieldAlert, ShieldCheck, Syringe } from "lucide-react";
import { BLOOD_COMPONENTS, BLOOD_GROUPS } from "../../data/initialData";
function PortalInventoryTab({
  batches,
  transactions,
  bloodBanks,
  canManage,
  onAddBatch,
  onVerifyBatch,
  onIssueBatchUnits,
  onQuarantineBatch
}) {
  const todayIso = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
  const [bankId, setBankId] = useState(bloodBanks[0]?.id ?? "BB-1");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [component, setComponent] = useState("Red Cells (PRBC)");
  const [units, setUnits] = useState(4);
  const [collectedDate, setCollectedDate] = useState(todayIso);
  const [expiryDate, setExpiryDate] = useState(() => {
    const d = /* @__PURE__ */ new Date();
    d.setDate(d.getDate() + 35);
    return d.toISOString().split("T")[0];
  });
  const [issueTarget, setIssueTarget] = useState("Trauma Ward / Crossmatched Patient");
  const isExpired = (expiry) => expiry < todayIso;
  const daysToExpiry = (expiry) => {
    const diff = new Date(expiry).getTime() - new Date(todayIso).getTime();
    return Math.ceil(diff / (1e3 * 60 * 60 * 24));
  };
  const lowStockGroups = useMemo(() => {
    return BLOOD_GROUPS.filter((bg) => {
      const safeUnits = batches.filter((b) => b.bloodGroup === bg && b.verified && b.status === "available" && !isExpired(b.expiryDate)).reduce((sum, b) => sum + b.units, 0);
      return safeUnits <= 2;
    });
  }, [batches]);
  const expiringOrExpired = useMemo(
    () => batches.filter(
      (b) => b.status === "available" && (isExpired(b.expiryDate) || daysToExpiry(b.expiryDate) <= 5)
    ),
    [batches]
  );
  const handleCreateBatch = (e) => {
    e.preventDefault();
    if (!canManage) return;
    onAddBatch({ bankId, bloodGroup, component, units, collectedDate, expiryDate });
  };
  return <div className="space-y-6">
      {
    /* Safety Alerts */
  }
      {(lowStockGroups.length > 0 || expiringOrExpired.length > 0) && <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lowStockGroups.length > 0 && <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs">
                <p className="font-bold text-white mb-0.5">Low Verified Stock Alert (≤ 2 units)</p>
                <p className="text-[#d1d5db]">
                  Groups needing replenishment: <strong className="font-mono-tabular text-amber-300">{lowStockGroups.join(", ")}</strong>
                </p>
              </div>
            </div>}

          {expiringOrExpired.length > 0 && <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs">
                <p className="font-bold text-white mb-0.5">Expiry Watch Active</p>
                <p className="text-[#d1d5db]">
                  {expiringOrExpired.length} batch(es) are expired or expiring within 5 days. Expired/unverified batches are locked from transfusion issue.
                </p>
              </div>
            </div>}
        </div>}

      {
    /* Add Collection Batch */
  }
      <form
    onSubmit={handleCreateBatch}
    className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-5 space-y-4"
  >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <PackagePlus className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
            Record New Blood Collection Batch
          </h3>
          {!canManage && <span className="text-[11px] text-amber-300">
              View-only mode · Sign in as Blood Bank Staff or Administrator to modify stock
            </span>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <select
    value={bankId}
    onChange={(e) => setBankId(e.target.value)}
    aria-label="Blood Bank Center"
    disabled={!canManage}
    className="lg:col-span-2 h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] text-xs text-white outline-none"
  >
            {bloodBanks.map((b) => <option key={b.id} value={b.id}>
                {b.name}
              </option>)}
          </select>

          <select
    value={bloodGroup}
    onChange={(e) => setBloodGroup(e.target.value)}
    aria-label="Blood Group"
    disabled={!canManage}
    className="h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] text-xs text-white outline-none"
  >
            {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>
                {bg}
              </option>)}
          </select>

          <select
    value={component}
    onChange={(e) => setComponent(e.target.value)}
    aria-label="Component"
    disabled={!canManage}
    className="h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] text-xs text-white outline-none"
  >
            {BLOOD_COMPONENTS.map((c) => <option key={c} value={c}>
                {c}
              </option>)}
          </select>

          <input
    type="number"
    min={1}
    max={50}
    value={units}
    disabled={!canManage}
    onChange={(e) => setUnits(Math.max(1, Number(e.target.value)))}
    aria-label="Units collected"
    className="h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] text-xs text-white font-mono-tabular outline-none"
  />

          <input
    type="date"
    value={expiryDate}
    disabled={!canManage}
    onChange={(e) => setExpiryDate(e.target.value)}
    aria-label="Batch expiry date"
    className="h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] text-xs text-white outline-none"
  />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#9ca3af]">
            <span>Collected:</span>
            <input
    type="date"
    value={collectedDate}
    disabled={!canManage}
    onChange={(e) => setCollectedDate(e.target.value)}
    className="h-8 px-2 rounded bg-[#06080c] border border-[#1e2533] text-xs text-white outline-none"
  />
          </div>

          <button
    type="submit"
    disabled={!canManage}
    className="btn-sheen h-9 px-4 rounded-lg bg-[#e60000] hover:bg-[#c40000] disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
  >
            Log Collection Batch
          </button>
        </div>
      </form>

      {
    /* Batch Ledger Table */
  }
      <div className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-5 space-y-4 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-extrabold text-white">
            Batch Inventory &amp; Expiry Control
          </h3>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#8b95a5]">Issue destination:</span>
            <input
    type="text"
    value={issueTarget}
    onChange={(e) => setIssueTarget(e.target.value)}
    className="h-8 px-2.5 rounded-lg bg-[#06080c] border border-[#1e2533] text-xs text-white outline-none w-56"
  />
          </div>
        </div>

        <table className="w-full text-left text-xs min-w-[720px]">
          <thead>
            <tr className="border-b border-[#1e2533] text-[#8b95a5]">
              <th className="py-2 pr-3 font-semibold">Batch ID</th>
              <th className="py-2 pr-3 font-semibold">Center</th>
              <th className="py-2 pr-3 font-semibold">Group</th>
              <th className="py-2 pr-3 font-semibold">Component</th>
              <th className="py-2 pr-3 font-semibold text-right">Units</th>
              <th className="py-2 pr-3 font-semibold">Expiry</th>
              <th className="py-2 pr-3 font-semibold">Safety State</th>
              <th className="py-2 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1e2533]">
            {batches.map((b) => {
    const expired = isExpired(b.expiryDate) || b.status === "expired";
    const soon = !expired && daysToExpiry(b.expiryDate) <= 5;
    const safeToIssue = b.verified && !expired && b.status === "available" && b.units > 0;
    return <tr key={b.batchId} className="hover:bg-[#181d29]/60">
                  <td className="py-2.5 pr-3 font-mono-tabular font-bold text-white">{b.batchId}</td>
                  <td className="py-2.5 pr-3 text-[#d1d5db]">{b.bankName}</td>
                  <td className="py-2.5 pr-3 font-mono-tabular font-extrabold text-[#ff5252]">
                    {b.bloodGroup}
                  </td>
                  <td className="py-2.5 pr-3 text-[#9ca3af]">{b.component}</td>
                  <td className="py-2.5 pr-3 text-right font-mono-tabular font-bold text-white">
                    {b.units}
                  </td>
                  <td
      className={`py-2.5 pr-3 font-mono-tabular ${expired ? "text-red-400 font-bold" : soon ? "text-amber-300 font-bold" : "text-[#9ca3af]"}`}
    >
                    {b.expiryDate}
                  </td>
                  <td className="py-2.5 pr-3">
                    {expired ? <span className="text-red-400 font-bold">Expired · Blocked</span> : b.status === "quarantined" ? <span className="text-amber-400 font-bold">Quarantined</span> : b.status === "issued" || b.units === 0 ? <span className="text-[#8b95a5] font-semibold">Issued Out</span> : !b.verified ? <span className="text-amber-300 font-bold">Unverified · Locked</span> : <span className="text-emerald-400 font-bold inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Verified Ready
                      </span>}
                  </td>
                  <td className="py-2.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {!b.verified && !expired && b.status === "available" && canManage && <button
      type="button"
      onClick={() => onVerifyBatch(b.batchId)}
      className="px-2.5 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-bold inline-flex items-center gap-1 cursor-pointer"
    >
                          <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                          Verify
                        </button>}
                      {safeToIssue && canManage && <button
      type="button"
      onClick={() => onIssueBatchUnits(b.batchId, 1, issueTarget)}
      className="px-2.5 py-1 rounded bg-[#e60000] hover:bg-[#c40000] text-white font-bold inline-flex items-center gap-1 cursor-pointer"
    >
                          <Syringe className="w-3 h-3" aria-hidden="true" />
                          Issue 1u
                        </button>}
                      {b.status === "available" && canManage && <button
      type="button"
      onClick={() => onQuarantineBatch(b.batchId)}
      className="px-2 py-1 rounded bg-[#090c12] hover:bg-[#1e2533] border border-[#1e2533] text-[#9ca3af] hover:text-white cursor-pointer"
    >
                          Quarantine
                        </button>}
                    </div>
                  </td>
                </tr>;
  })}
          </tbody>
        </table>
      </div>

      {
    /* Inventory Transaction History */
  }
      <div className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-5">
        <h3 className="text-sm font-extrabold text-white mb-3">Inventory Transaction Ledger</h3>
        <div className="divide-y divide-[#1e2533] text-xs">
          {transactions.slice(0, 10).map((tx) => <div key={tx.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono-tabular font-bold text-[#ff5252]">{tx.batchId}</span>{" "}
                <span className="font-bold text-white uppercase">{tx.type}</span>{" "}
                <span className="text-[#d1d5db]">
                  ({tx.units}u {tx.bloodGroup} {tx.component}) · {tx.bankName}
                </span>
                <p className="text-[11px] text-[#8b95a5]">{tx.note}</p>
              </div>
              <span className="text-[11px] text-[#8b95a5]">
                {tx.actor} · {tx.timestamp}
              </span>
            </div>)}
        </div>
      </div>
    </div>;
}
export {
  PortalInventoryTab
};
