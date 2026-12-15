import { lazy, Suspense, useMemo, useState } from "react";
import { BarChart3, Box, Download, TrendingUp } from "lucide-react";
import { MONTHLY_TRENDS_DATA } from "../../data/managementData";
import { exportRowsToCsv } from "../../utils/security";
import { AnimatedCounter } from "../AnimatedCounter";

const BloodStock3DVisualizer = lazy(() =>
  import("../three/BloodStock3DVisualizer").then((m) => ({ default: m.BloodStock3DVisualizer }))
);
function PortalAnalyticsTab({
  donors,
  requests,
  batches,
  appointments,
  records,
  bloodBanks,
  usersCount,
  onNotifyCsvExport
}) {
  const [cityScope, setCityScope] = useState("all");
  const [monthRange, setMonthRange] = useState("6m");
  const [inspectedGroup, setInspectedGroup] = useState("O+");
  const [show3DStage, setShow3DStage] = useState(true);
  const todayIso = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
  const scopedDonors = useMemo(
    () => cityScope === "all" ? donors : donors.filter((d) => d.city === cityScope),
    [donors, cityScope]
  );
  const scopedRequests = useMemo(
    () => cityScope === "all" ? requests : requests.filter((r) => r.city === cityScope),
    [requests, cityScope]
  );
  const cities = useMemo(
    () => ["all", ...Array.from(new Set(donors.map((d) => d.city)))],
    [donors]
  );
  const verifiedDonorsCount = scopedDonors.filter((d) => d.verified).length;
  const activeRequestsCount = scopedRequests.filter(
    (r) => r.status !== "fulfilled" && r.lifecycleStage !== "Cancelled"
  ).length;
  const completedRequestsCount = scopedRequests.filter(
    (r) => r.status === "fulfilled" || r.lifecycleStage === "Fulfilled"
  ).length;
  const safeAvailableUnits = batches.filter((b) => b.verified && b.status === "available" && b.expiryDate >= todayIso).reduce((acc, b) => acc + b.units, 0);
  const pendingVerifications = donors.filter((d) => !d.verified).length + requests.filter((r) => !r.verifiedByAdmin && r.lifecycleStage !== "Cancelled").length + batches.filter((b) => !b.verified && b.status === "available").length;
  const visibleMonths = monthRange === "3m" ? MONTHLY_TRENDS_DATA.slice(-3) : MONTHLY_TRENDS_DATA;
  const maxTrendVal = Math.max(1, ...visibleMonths.map((m) => Math.max(m.donations, m.requests)));
  const groupDistribution = useMemo(() => {
    const orderedGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
    return orderedGroups.map((bg) => ({
      group: bg,
      donors: scopedDonors.filter((d) => d.bloodGroup === bg).length,
      units: batches.filter((b) => b.bloodGroup === bg && b.verified && b.status === "available" && b.expiryDate >= todayIso).reduce((sum, b) => sum + b.units, 0)
    }));
  }, [scopedDonors, batches, todayIso]);
  const maxGroupVal = Math.max(1, ...groupDistribution.map((g) => Math.max(g.donors, g.units)));
  const citySummary = useMemo(() => {
    const cityList = Array.from(/* @__PURE__ */ new Set([...donors.map((d) => d.city), ...requests.map((r) => r.city)]));
    return cityList.map((city) => ({
      city,
      donors: donors.filter((d) => d.city === city).length,
      available: donors.filter((d) => d.city === city && d.available).length,
      requests: requests.filter((r) => r.city === city).length
    }));
  }, [donors, requests]);
  const handleExportReport = () => {
    const headers = ["Blood Group", "Registered Donors", "Safe Available Units"];
    const rows = groupDistribution.map((g) => [g.group, g.donors, g.units]);
    exportRowsToCsv(`bloodcare-analytics-${todayIso}.csv`, headers, rows);
    onNotifyCsvExport?.();
  };
  return <div className="space-y-6">
      {
    /* Filter & Export Bar */
  }
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#12161f] border border-[#1e2533] rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-2">
          <select
    value={cityScope}
    onChange={(e) => setCityScope(e.target.value)}
    aria-label="Filter analytics by city"
    className="h-9 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] text-xs font-semibold text-white outline-none"
  >
            {cities.map((c) => <option key={c} value={c}>
                {c === "all" ? "All Cities" : c}
              </option>)}
          </select>

          <div className="flex items-center gap-1 bg-[#06080c] border border-[#1e2533] p-1 rounded-lg">
            {["3m", "6m"].map((r) => <button
    key={r}
    type="button"
    onClick={() => setMonthRange(r)}
    className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer ${monthRange === r ? "bg-[#e60000] text-white" : "text-[#8b95a5] hover:text-white"}`}
  >
                {r === "3m" ? "Last 3 Months" : "Last 6 Months"}
              </button>)}
          </div>
        </div>

        <button
    type="button"
    onClick={handleExportReport}
    className="h-9 px-4 rounded-lg bg-[#06080c] hover:bg-[#181d29] border border-[#1e2533] hover:border-[#e60000]/60 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
  >
          <Download className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
          Download CSV Report
        </button>
      </div>

      {/* Live System KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total Users", value: usersCount },
          { label: "Registered Donors", value: scopedDonors.length },
          { label: "Verified Donors", value: verifiedDonorsCount },
          { label: "Active Requests", value: activeRequestsCount },
          { label: "Completed Requests", value: completedRequestsCount },
          { label: "Verified Donations", value: records.length },
          { label: "Safe Blood Units", value: safeAvailableUnits },
          { label: "Pending Reviews", value: pendingVerifications }
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-[#12161f] border border-[#1e2533] hover:border-[#e60000]/45 rounded-xl p-4 surface-3d card-glow"
          >
            <p className="text-[11px] font-semibold text-[#8b95a5] mb-1">{kpi.label}</p>
            <p className="text-2xl font-extrabold text-white font-mono-tabular">
              <AnimatedCounter target={kpi.value} suffix="" durationMs={750} />
            </p>
          </div>
        ))}
      </div>

      {/* Interactive 3D Blood Network Telemetry Stage */}
      <div className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Box className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
              3D Blood Network Telemetry Stage
            </h3>
            <p className="text-[11px] text-[#8b95a5] mt-0.5">
              Hover or click any 3D blood group column to inspect donor readiness vs. safe verified stock.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {(() => {
              const active = groupDistribution.find((g) => g.group === inspectedGroup) || groupDistribution[0];
              const pct = scopedDonors.length > 0 && active ? Math.round((active.donors / scopedDonors.length) * 100) : 0;
              return active ? (
                <span className="px-2.5 py-1 rounded-lg bg-[#06080c] border border-[#1e2533] text-[11px] font-mono-tabular text-[#d1d5db]">
                  <strong className="text-[#ff5252]">{active.group}</strong> · {active.donors} donors ({pct}%) · {active.units} safe units
                </span>
              ) : null;
            })()}
            <button
              type="button"
              onClick={() => setShow3DStage((prev) => !prev)}
              className="px-3 py-1.5 rounded-lg bg-[#06080c] hover:bg-[#181d29] border border-[#1e2533] text-xs font-bold text-white cursor-pointer"
            >
              {show3DStage ? "Hide 3D" : "Show 3D"}
            </button>
          </div>
        </div>

        {show3DStage && (
          <Suspense
            fallback={
              <div className="h-[260px] rounded-xl bg-[#090c12] border border-[#1e2533] flex items-center justify-center text-xs text-[#8b95a5]">
                Loading 3D telemetry stage...
              </div>
            }
          >
            <BloodStock3DVisualizer
              items={groupDistribution.map((g) => ({
                label: g.group,
                primaryVal: g.donors,
                secondaryVal: g.units
              }))}
              primaryLabel="Donors"
              secondaryLabel="Safe Units"
              selectedLabel={inspectedGroup}
              onSelectLabel={setInspectedGroup}
              heightClass="h-[260px]"
            />
          </Suspense>
        )}
      </div>

      {/* Interactive Trend & Distribution Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
              Monthly Donation &amp; Fulfillment Trends
            </h3>
            <span className="text-[11px] text-[#8b95a5]">Donations vs. Fulfilled</span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 items-end h-44 pt-4">
            {visibleMonths.map((item) => {
    const dPct = Math.max(12, Math.round(item.donations / maxTrendVal * 100));
    const fPct = Math.max(12, Math.round(item.fulfilled / maxTrendVal * 100));
    return <div key={item.month} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <div className="flex items-end gap-1 h-28 w-full justify-center">
                    <div
      title={`Donations: ${item.donations}`}
      style={{ height: `${dPct}%` }}
      className="w-3 rounded-t bg-[#e60000]"
    />
                    <div
      title={`Fulfilled Requests: ${item.fulfilled}`}
      style={{ height: `${fPct}%` }}
      className="w-3 rounded-t bg-emerald-500"
    />
                  </div>
                  <span className="text-[11px] font-mono-tabular text-[#d1d5db] font-bold">
                    {item.month}
                  </span>
                  <span className="text-[10px] font-mono-tabular text-[#8b95a5]">
                    {item.donations}/{item.fulfilled}
                  </span>
                </div>;
  })}
          </div>
        </div>

        <div className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
              Blood Group Distribution (Donors vs. Safe Units)
            </h3>
            <span className="text-[11px] text-[#8b95a5]">Live Database</span>
          </div>

          <div className="space-y-2.5">
            {groupDistribution.map((g) => <div key={g.group} className="grid grid-cols-12 items-center gap-2 text-xs">
                <span className="col-span-2 font-mono-tabular font-extrabold text-white">
                  {g.group}
                </span>
                <div className="col-span-7 h-2.5 rounded-full bg-[#06080c] border border-[#1e2533] overflow-hidden flex">
                  <div
    style={{ width: `${Math.round(g.donors / maxGroupVal * 50)}%` }}
    className="h-full bg-[#e60000]"
    title={`${g.donors} donors`}
  />
                  <div
    style={{ width: `${Math.round(g.units / maxGroupVal * 50)}%` }}
    className="h-full bg-emerald-500"
    title={`${g.units} safe units`}
  />
                </div>
                <span className="col-span-3 text-right font-mono-tabular text-[11px] text-[#9ca3af]">
                  {g.donors}d · {g.units}u
                </span>
              </div>)}
          </div>
        </div>
      </div>

      {
    /* City Summary & Center Performance Table */
  }
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-[#12161f] border border-[#1e2533] rounded-2xl p-5">
          <h3 className="text-sm font-extrabold text-white mb-3">City-Wise Readiness</h3>
          <div className="divide-y divide-[#1e2533] text-xs">
            {citySummary.map((c) => <div key={c.city} className="py-2.5 flex items-center justify-between">
                <span className="font-bold text-white">{c.city}</span>
                <span className="font-mono-tabular text-[#9ca3af]">
                  {c.available}/{c.donors} available · {c.requests} reqs
                </span>
              </div>)}
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#12161f] border border-[#1e2533] rounded-2xl p-5 overflow-x-auto">
          <h3 className="text-sm font-extrabold text-white mb-3">Donation Center Performance</h3>
          <table className="w-full text-left text-xs min-w-[440px]">
            <thead>
              <tr className="border-b border-[#1e2533] text-[#8b95a5]">
                <th className="py-2 pr-3 font-semibold">Center</th>
                <th className="py-2 pr-3 font-semibold">City</th>
                <th className="py-2 pr-3 font-semibold text-right">Safe Batches</th>
                <th className="py-2 font-semibold text-right">Appointments</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1e2533]">
              {bloodBanks.map((bank) => {
    const centerBatches = batches.filter(
      (b) => b.bankId === bank.id && b.verified && b.status === "available" && b.expiryDate >= todayIso
    ).length;
    const centerApts = appointments.filter((a) => a.bankId === bank.id).length;
    return <tr key={bank.id}>
                    <td className="py-2.5 pr-3 font-bold text-white">{bank.name}</td>
                    <td className="py-2.5 pr-3 text-[#9ca3af]">{bank.city}</td>
                    <td className="py-2.5 pr-3 text-right font-mono-tabular text-emerald-400">
                      {centerBatches}
                    </td>
                    <td className="py-2.5 text-right font-mono-tabular text-white">{centerApts}</td>
                  </tr>;
  })}
            </tbody>
          </table>
        </div>
      </div>
    </div>;
}
export {
  PortalAnalyticsTab
};
