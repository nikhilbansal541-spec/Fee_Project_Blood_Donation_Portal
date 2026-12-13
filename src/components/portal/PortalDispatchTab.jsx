import { useState } from "react";
import { Info, ShieldCheck, Siren, UserCheck } from "lucide-react";
import { rankMatchingDonors } from "../../utils/matching";
const STAGES = [
  "Pending",
  "Verified",
  "Donor Matched",
  "In Progress",
  "Fulfilled",
  "Cancelled"
];
function PortalDispatchTab({
  requests,
  donors,
  canAdminVerify,
  onUpdateLifecycle,
  onVerifyRequest,
  onContactDonor,
  onRequestBlood
}) {
  const [selectedId, setSelectedId] = useState(requests[0]?.id ?? "");
  const selectedRequest = requests.find((r) => r.id === selectedId) ?? requests[0] ?? null;
  const rankedMatches = selectedRequest ? rankMatchingDonors(selectedRequest, donors) : [];
  return <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#12161f] border border-[#1e2533] rounded-2xl p-4">
        <div>
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Siren className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
            Emergency Dispatch Queue &amp; Smart Donor Matching Engine
          </h3>
          <p className="text-xs text-[#8b95a5]">
            Select any request to inspect ABO/Rh &amp; component compatibility rankings.
          </p>
        </div>

        <button
    type="button"
    onClick={onRequestBlood}
    className="btn-sheen h-9 px-4 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold cursor-pointer"
  >
          + Create Emergency Request
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {
    /* Request Queue */
  }
        <div className="lg:col-span-5 space-y-3">
          {requests.map((req) => {
    const active = selectedRequest?.id === req.id;
    const stage = req.lifecycleStage ?? (req.status === "fulfilled" ? "Fulfilled" : req.status === "en_route" ? "In Progress" : "Donor Matched");
    return <div
      key={req.id}
      onClick={() => setSelectedId(req.id)}
      className={`rounded-xl border p-4 cursor-pointer transition-colors space-y-2.5 ${active ? "bg-[#181d29] border-[#e60000]" : "bg-[#12161f] border-[#1e2533] hover:border-[#e60000]/55"}`}
    >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-xs font-bold text-[#ff5252]">
                    {req.id} · {req.urgency}
                  </span>
                  <span className="font-mono-tabular text-xs font-extrabold px-2 py-0.5 rounded bg-[#e60000] text-white">
                    {req.bloodGroup}
                  </span>
                </div>

                <div>
                  <p className="text-sm font-bold text-white">
                    {req.patientIdentifier ? `${req.patientIdentifier} (${req.patientName})` : req.patientName}
                  </p>
                  <p className="text-xs text-[#8b95a5]">
                    {req.hospital}, {req.city} · {req.component ?? "Whole Blood"} ({req.units}u)
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#1e2533] text-[11px]">
                  <span className="text-emerald-400 font-semibold inline-flex items-center gap-1">
                    {req.verifiedByAdmin && <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />}
                    {stage}
                  </span>

                  <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                    {canAdminVerify && !req.verifiedByAdmin && <button
      type="button"
      onClick={() => onVerifyRequest(req.id)}
      className="px-2 py-1 rounded bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-bold cursor-pointer"
    >
                        Verify
                      </button>}
                    <select
      value={stage}
      onChange={(e) => onUpdateLifecycle(req.id, e.target.value)}
      aria-label={`Update status for ${req.id}`}
      className="h-7 px-2 rounded bg-[#06080c] border border-[#1e2533] text-[11px] text-white outline-none"
    >
                      {STAGES.map((st) => <option key={st} value={st}>
                          {st}
                        </option>)}
                    </select>
                  </div>
                </div>
              </div>;
  })}
        </div>

        {
    /* Smart Donor Matching Results */
  }
        <div className="lg:col-span-7 bg-[#12161f] border border-[#1e2533] rounded-2xl p-5 space-y-4">
          {!selectedRequest ? <p className="text-xs text-[#8b95a5]">No request selected.</p> : <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#1e2533]">
                <div>
                  <h4 className="text-sm font-extrabold text-white">
                    Smart Matches for {selectedRequest.id} ({selectedRequest.bloodGroup} ·{" "}
                    {selectedRequest.component ?? "Whole Blood"})
                  </h4>
                  <p className="text-xs text-[#8b95a5]">
                    Ranked by ABO/Rh component compatibility, availability, proximity to {selectedRequest.city}, and 90-day interval.
                  </p>
                </div>
                <span className="font-mono-tabular text-xs font-bold text-[#ff5252]">
                  {rankedMatches.length} candidates
                </span>
              </div>

              <div className="space-y-2.5">
                {rankedMatches.map((m) => <div
    key={m.donor.id}
    className="bg-[#090c12] border border-[#1e2533] rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3"
  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tabular text-xs font-extrabold px-2 py-0.5 rounded bg-[#e60000]/15 border border-[#e60000]/45 text-[#ff5252]">
                          {m.donor.bloodGroup}
                        </span>
                        <span className="text-sm font-bold text-white">{m.donor.name}</span>
                        <span className="text-[11px] text-emerald-400 font-bold tabular-nums">
                          Match {m.score}/100
                        </span>
                      </div>
                      <p className="text-xs text-[#8b95a5]">
                        {m.matchType} · {m.donor.city} · {m.reasons.join(" \xB7 ")}
                      </p>
                    </div>

                    <button
    type="button"
    onClick={() => {
      onUpdateLifecycle(selectedRequest.id, "Donor Matched");
      onContactDonor(m.donor);
    }}
    className="btn-sheen h-9 px-3.5 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
  >
                      <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      Match &amp; Contact
                    </button>
                  </div>)}
              </div>

              <p className="text-[11px] text-[#8b95a5] flex items-start gap-2 pt-2 border-t border-[#1e2533]">
                <Info className="w-4 h-4 text-[#ff5252] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Smart matching assists coordinator outreach only. Do not assume donor medical eligibility solely from profile status — final screening &amp; serological crossmatching must be performed by qualified hospital staff.
                </span>
              </p>
            </>}
        </div>
      </div>
    </div>;
}
export {
  PortalDispatchTab
};
