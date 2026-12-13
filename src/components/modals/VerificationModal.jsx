import { Award, CheckCircle2, Droplet, Lock, MapPin, ShieldAlert, ShieldCheck, X } from "lucide-react";
import { ModalShell } from "./ModalShell";
function VerificationModal({
  target,
  donors,
  records,
  onClose
}) {
  const donorMatch = target?.type === "donor" ? donors.find((d) => d.id.toLowerCase() === target.id.toLowerCase()) ?? null : null;
  const certMatch = target?.type === "certificate" ? records.find((r) => r.certificateId?.toLowerCase() === target.id.toLowerCase()) ?? null : null;
  return <ModalShell
    isOpen={Boolean(target)}
    onClose={onClose}
    ariaLabel="Public BloodCare Verification"
    maxWidthClass="max-w-md"
  >
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#1e2533]">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#e60000]" aria-hidden="true" />
          <h2 className="text-base font-extrabold text-white">Public QR Verification</h2>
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

      {target?.type === "donor" && donorMatch ? <div className="space-y-4">
          <div className="rounded-xl border border-[#1e2533] bg-[#090c12] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono-tabular text-xs font-bold text-[#8b95a5]">
                DONOR ID: {donorMatch.id}
              </span>
              <span className="font-mono-tabular text-sm font-extrabold px-2.5 py-1 rounded bg-[#e60000] text-white">
                {donorMatch.bloodGroup}
              </span>
            </div>

            <div>
              <h3 className="text-xl font-extrabold text-white">{donorMatch.name}</h3>
              <p className="text-xs text-[#9ca3af] flex items-center gap-1.5 mt-1">
                <MapPin className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                {donorMatch.city} (City-level only)
              </p>
            </div>

            <div className="pt-3 border-t border-[#1e2533] flex items-center justify-between text-xs">
              <span
    className={`inline-flex items-center gap-1.5 font-bold ${donorMatch.verified ? "text-emerald-400" : "text-amber-400"}`}
  >
                {donorMatch.verified ? <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> : <ShieldAlert className="w-4 h-4" aria-hidden="true" />}
                {donorMatch.verified ? "Verified Community Donor" : "Verification Pending"}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#d1d5db] tabular-nums">
                <Droplet className="w-3.5 h-3.5 text-[#e60000] fill-[#e60000]" aria-hidden="true" />
                {donorMatch.donationsCount} donations
              </span>
            </div>
          </div>

          <p className="text-[11px] text-[#8b95a5] flex items-start gap-2 bg-[#090c12] border border-[#1e2533] rounded-lg p-3">
            <Lock className="w-4 h-4 text-[#ff5252] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Privacy Protection Active: Phone numbers, email addresses, and residential street details are never exposed on public QR verification pages.
            </span>
          </p>
        </div> : target?.type === "certificate" && certMatch && certMatch.verified ? <div className="space-y-4">
          <div className="rounded-xl border border-emerald-500/35 bg-[#090c12] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono-tabular text-xs font-bold text-emerald-400 inline-flex items-center gap-1.5">
                <Award className="w-4 h-4" aria-hidden="true" />
                {certMatch.certificateId}
              </span>
              <span className="font-mono-tabular text-xs font-extrabold px-2 py-0.5 rounded bg-[#e60000] text-white">
                {certMatch.bloodGroup}
              </span>
            </div>

            <div>
              <h3 className="text-lg font-extrabold text-white">{certMatch.donorName}</h3>
              <p className="text-xs text-[#9ca3af] mt-0.5">
                {certMatch.component} · {certMatch.units} unit
              </p>
            </div>

            <div className="pt-3 border-t border-[#1e2533] space-y-1 text-xs text-[#d1d5db]">
              <p>
                <span className="text-[#8b95a5]">Center:</span> {certMatch.centerName}
              </p>
              <p>
                <span className="text-[#8b95a5]">Verified Date:</span> {certMatch.date}
              </p>
              <p className="text-emerald-400 font-bold flex items-center gap-1.5 pt-1">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Authentic Verified Donation Record
              </p>
            </div>
          </div>

          <p className="text-[11px] text-[#8b95a5] flex items-start gap-2 bg-[#090c12] border border-[#1e2533] rounded-lg p-3">
            <Lock className="w-4 h-4 text-[#ff5252] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Public verification confirms donation authenticity only without revealing personal contact data.
            </span>
          </p>
        </div> : <div className="rounded-xl border border-red-500/35 bg-red-500/10 p-6 text-center space-y-2">
          <ShieldAlert className="w-8 h-8 text-red-400 mx-auto" aria-hidden="true" />
          <h3 className="text-sm font-bold text-white">Record Not Found or Unverified</h3>
          <p className="text-xs text-[#9ca3af]">
            No verified public record matches ID &ldquo;{target?.id}&rdquo;.
          </p>
        </div>}
    </ModalShell>;
}
export {
  VerificationModal
};
