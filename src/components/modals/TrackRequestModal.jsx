import { useState } from "react";
import { motion } from "motion/react";
import { Ban, CheckCircle2, Clock, Plus, Route, Search, ShieldCheck, Users, X } from "lucide-react";
import { rankMatchingDonors } from "../../utils/matching";
import { ModalShell } from "./ModalShell";
const STATUS_LABELS = {
  broadcasted: "Pending Verification",
  donors_notified: "Donors Alerted",
  en_route: "In Progress",
  fulfilled: "Fulfilled"
};
function TrackRequestModal({
  isOpen,
  onClose,
  requests,
  donors = [],
  onOpenNewRequest,
  onCancelRequest,
  onAdvanceStage,
  onContactDonor
}) {
  const [query, setQuery] = useState("");
  const [expandedMatchId, setExpandedMatchId] = useState(null);
  const q = query.trim().toLowerCase();
  const filtered = requests.filter(
    (req) => !q || req.id.toLowerCase().includes(q) || req.patientName.toLowerCase().includes(q) || req.city.toLowerCase().includes(q)
  );
  return <ModalShell
    isOpen={isOpen}
    onClose={onClose}
    ariaLabel="Live Blood Request Tracker"
    maxWidthClass="max-w-2xl"
  >
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#1e2533]">
        <div className="flex items-center gap-2.5">
          <Route className="w-5 h-5 text-[#e60000]" aria-hidden="true" />
          <h2 className="text-lg font-extrabold">Live Blood Request Tracker</h2>
        </div>
        <button
    type="button"
    aria-label="Close modal"
    onClick={onClose}
    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#8b95a5] hover:text-white hover:bg-[#181d29] cursor-pointer"
  >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5 mb-4">
        <div className="relative flex-1">
          <Search
    className="w-4 h-4 text-[#8b95a5] absolute left-3.5 top-1/2 -translate-y-1/2"
    aria-hidden="true"
  />
          <input
    type="text"
    value={query}
    onChange={(e) => setQuery(e.target.value)}
    placeholder="Search Request ID (e.g. REQ-4091), city, or patient..."
    className="w-full h-10 pl-10 pr-3.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  />
        </div>
        <motion.button
    type="button"
    whileHover={{ scale: 1.03 }}
    whileTap={{ scale: 0.96 }}
    onClick={onOpenNewRequest}
    className="btn-sheen h-10 px-4 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
  >
          <Plus className="w-4 h-4" aria-hidden="true" />
          New Request
        </motion.button>
      </div>

      <div className="space-y-3 pr-1">
        {filtered.length === 0 ? <div className="text-center py-8 text-sm text-[#8b95a5]">
            No matching blood requests found.
          </div> : filtered.map((req, idx) => {
    const stage = req.lifecycleStage ?? STATUS_LABELS[req.status];
    const isCancelled = req.lifecycleStage === "Cancelled";
    const isFulfilled = req.status === "fulfilled" || req.lifecycleStage === "Fulfilled";
    const matches = expandedMatchId === req.id ? rankMatchingDonors(req, donors).slice(0, 3) : [];
    return <motion.div
      key={req.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.04 }}
      className="bg-[#090c12] border border-[#1e2533] hover:border-[#e60000]/45 rounded-xl p-4 transition-colors space-y-3"
    >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-tabular text-xs font-bold text-[#ff5252]">
                    {req.id} · {req.urgency} · {req.component ?? "Whole Blood"}
                  </span>
                  <span className="text-xs text-[#8b95a5]">
                    {req.requiredByDate ? `By ${req.requiredByDate} \xB7 ` : ""}
                    {req.timestamp}
                  </span>
                </div>

                <div>
                  <p className="text-sm font-bold text-white mb-0.5">
                    {req.patientIdentifier ? `${req.patientIdentifier} (${req.patientName})` : req.patientName} ·{" "}
                    <span className="text-[#ff5252]">{req.bloodGroup}</span> · {req.units} unit{req.units > 1 ? "s" : ""}
                  </p>
                  <p className="text-xs text-[#8b95a5]">
                    {req.hospital}, {req.city}
                    {req.contactPerson ? ` \xB7 Contact: ${req.contactPerson}` : ""}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-[#1e2533] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span
      className={`inline-flex items-center gap-1.5 font-semibold ${isCancelled ? "text-[#8b95a5]" : isFulfilled ? "text-emerald-400" : "text-amber-300"}`}
    >
                    {isCancelled ? <Ban className="w-4 h-4 text-[#8b95a5]" aria-hidden="true" /> : isFulfilled ? <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> : <Clock className="w-4 h-4" aria-hidden="true" />}
                    {stage}
                    {req.verifiedByAdmin && <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 ml-1" aria-label="Admin verified" />}
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    {donors.length > 0 && !isCancelled && !isFulfilled && <button
      type="button"
      onClick={() => setExpandedMatchId((prev) => prev === req.id ? null : req.id)}
      className="px-2.5 py-1 rounded-md bg-[#12161f] hover:bg-[#181d29] border border-[#1e2533] text-[11px] font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
    >
                        <Users className="w-3 h-3 text-[#ff5252]" aria-hidden="true" />
                        {expandedMatchId === req.id ? "Hide Matches" : "Smart Matches"}
                      </button>}

                    {onAdvanceStage && !isCancelled && !isFulfilled && <button
      type="button"
      onClick={() => onAdvanceStage(req.id, "Fulfilled")}
      className="px-2.5 py-1 rounded-md bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-[11px] font-semibold text-emerald-300 cursor-pointer"
    >
                        Mark Fulfilled
                      </button>}

                    {onCancelRequest && !isCancelled && !isFulfilled && <button
      type="button"
      onClick={() => onCancelRequest(req.id)}
      className="px-2.5 py-1 rounded-md bg-[#12161f] hover:bg-red-500/15 border border-[#1e2533] hover:border-red-500/40 text-[11px] font-semibold text-[#9ca3af] hover:text-red-300 cursor-pointer"
    >
                        Cancel
                      </button>}
                  </div>
                </div>

                {expandedMatchId === req.id && <div className="pt-2.5 border-t border-[#1e2533] space-y-2">
                    <p className="text-[11px] font-semibold text-[#9ca3af]">
                      Top Ranked Compatible Donors (Informational — medical crossmatch required):
                    </p>
                    {matches.length === 0 ? <p className="text-xs text-[#8b95a5]">No discoverable compatible donors found.</p> : matches.map((m) => <div
      key={m.donor.id}
      className="flex flex-wrap items-center justify-between gap-2 bg-[#12161f] border border-[#1e2533] rounded-lg px-3 py-2 text-xs"
    >
                          <div>
                            <span className="font-bold text-white">{m.donor.name}</span>{" "}
                            <span className="font-mono-tabular text-[#ff5252] font-bold">
                              ({m.donor.bloodGroup})
                            </span>{" "}
                            <span className="text-[#8b95a5]">
                              · {m.donor.city} · Score {m.score}/100
                            </span>
                            <p className="text-[11px] text-[#8b95a5]">{m.reasons.join(" \xB7 ")}</p>
                          </div>
                          {onContactDonor && <button
      type="button"
      onClick={() => {
        onClose();
        onContactDonor(m.donor);
      }}
      className="px-3 py-1.5 rounded-md bg-[#e60000] hover:bg-[#c40000] text-white text-[11px] font-bold cursor-pointer"
    >
                              Contact
                            </button>}
                        </div>)}
                  </div>}
              </motion.div>;
  })}
      </div>
    </ModalShell>;
}
export {
  TrackRequestModal
};
