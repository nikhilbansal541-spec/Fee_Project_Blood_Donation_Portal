import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { CheckCircle2, Download, Droplet, ExternalLink, MapPin, ShieldAlert, ShieldCheck, X } from "lucide-react";
import { QrCodeGraphic } from "../QrCodeGraphic";
import { ModalShell } from "./ModalShell";
function DonorCardModal({
  donor,
  onClose,
  onContact,
  onDownloadSuccess,
  onOpenVerification
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [10, -10]), {
    stiffness: 260,
    damping: 22
  });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-10, 10]), {
    stiffness: 260,
    damping: 22
  });
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width * 100;
    const py = (e.clientY - rect.top) / rect.height * 100;
    e.currentTarget.style.setProperty("--gx", `${px}%`);
    e.currentTarget.style.setProperty("--gy", `${py}%`);
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };
  const verificationUrl = donor && typeof window !== "undefined" ? `${window.location.origin}/#verify/donor/${donor.id}` : donor ? `bloodcare://verify/donor/${donor.id}` : "";
  const handleDownloadPass = () => {
    if (!donor) return;
    const safeName = donor.name.replace(/[<>&"']/g, "");
    const safeCity = donor.city.replace(/[<>&"']/g, "");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="680" height="400" viewBox="0 0 680 400">
  <defs>
    <linearGradient id="cardBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#25090d"/>
      <stop offset="55%" stop-color="#12161f"/>
      <stop offset="100%" stop-color="#07090e"/>
    </linearGradient>
  </defs>
  <rect width="680" height="400" rx="24" fill="url(#cardBg)"/>
  <rect x="14" y="14" width="652" height="372" rx="18" fill="none" stroke="#e60000" stroke-opacity="0.45" stroke-width="1.5"/>
  <text x="42" y="64" fill="#ff6b6b" font-family="sans-serif" font-size="13" font-weight="700" letter-spacing="2">BLOODCARE MEMBER PASS</text>
  <text x="42" y="90" fill="#8b95a5" font-family="monospace" font-size="13">ID: ${donor.id} \xB7 ${donor.verified ? "VERIFIED" : "PENDING REVIEW"}</text>
  <rect x="556" y="42" width="82" height="58" rx="12" fill="#e60000"/>
  <text x="597" y="80" text-anchor="middle" fill="#ffffff" font-family="monospace" font-size="24" font-weight="800">${donor.bloodGroup}</text>
  <text x="42" y="192" fill="#ffffff" font-family="sans-serif" font-size="36" font-weight="800">${safeName}</text>
  <text x="42" y="228" fill="#d1d5db" font-family="sans-serif" font-size="16">${safeCity} \xB7 ${donor.verified ? "Verified Voluntary Donor" : "Awaiting Verification"}</text>
  <line x1="42" y1="296" x2="638" y2="296" stroke="#1e2533" stroke-width="1.5"/>
  <text x="42" y="340" fill="#10b981" font-family="sans-serif" font-size="15" font-weight="700">${donor.available ? "ACTIVE &amp; READY" : "COOLING PERIOD"}</text>
  <text x="638" y="340" text-anchor="end" fill="#ffffff" font-family="sans-serif" font-size="15" font-weight="700">${donor.donationsCount} Verified Donations</text>
</svg>`;
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `BloodCare-Pass-${donor.id}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    onDownloadSuccess?.(donor.name);
  };
  return <ModalShell
    isOpen={Boolean(donor)}
    onClose={onClose}
    ariaLabel={donor ? `${donor.name} Digital Donor Pass` : "Digital Donor Pass"}
    maxWidthClass="max-w-md"
  >
      {donor && <div className="space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#1e2533]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#e60000]" aria-hidden="true" />
              <h2 className="text-base font-extrabold">Digital Donor Identity Card</h2>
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

          <div style={{ perspective: 900 }}>
            <motion.div
    onMouseMove={handleMouseMove}
    onMouseLeave={handleMouseLeave}
    style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
    className="holo-card relative rounded-2xl border border-[#e60000]/45 bg-gradient-to-br from-[#23090d] via-[#12161f] to-[#080b10] p-6 shadow-[0_20px_50px_rgba(230,0,0,0.22)] overflow-hidden"
  >
              <div
    aria-hidden="true"
    className="pointer-events-none absolute -top-16 -right-16 w-44 h-44 rounded-full bg-[#e60000]/20 blur-2xl"
  />

              <div className="relative z-10 flex items-start justify-between mb-5">
                <div>
                  <p className="text-[11px] font-bold tracking-wider uppercase text-[#ff6b6b]">
                    BloodCare Member Card
                  </p>
                  <p className="font-mono-tabular text-xs text-[#8b95a5] mt-0.5">
                    ID: {donor.id}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-[#e60000] flex items-center justify-center font-mono-tabular text-lg font-extrabold text-white shadow-[0_0_20px_rgba(230,0,0,0.65)]">
                  {donor.bloodGroup}
                </div>
              </div>

              <div className="relative z-10 flex items-end justify-between gap-4 mb-5">
                <div className="min-w-0">
                  <h3 className="text-2xl font-extrabold text-white mb-1 truncate">{donor.name}</h3>
                  <p className="text-xs text-[#d1d5db] flex items-center gap-1.5 mb-2">
                    <MapPin className="w-3.5 h-3.5 text-[#ff5252] shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {donor.area ? `${donor.area}, ` : ""}
                      {donor.city}
                    </span>
                  </p>
                  <span
    className={`inline-flex items-center gap-1 text-[11px] font-bold ${donor.verified ? "text-emerald-400" : "text-amber-400"}`}
  >
                    {donor.verified ? <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" /> : <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />}
                    {donor.verified ? "Verified Donor Identity" : "Verification Pending"}
                  </span>
                </div>

                <QrCodeGraphic
    value={verificationUrl}
    size={74}
    label={`Public verification QR code for ${donor.name}`}
  />
              </div>

              <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  {donor.available ? "Active & Ready" : "Cooling Period"}
                </span>
                <span className="inline-flex items-center gap-1 text-[#d1d5db] font-semibold tabular-nums">
                  <Droplet className="w-3.5 h-3.5 text-[#e60000] fill-[#e60000]" aria-hidden="true" />
                  {donor.donationsCount} Donations
                </span>
              </div>
            </motion.div>
          </div>

          {onOpenVerification && <button
    type="button"
    onClick={() => {
      onClose();
      onOpenVerification(donor.id);
    }}
    className="w-full h-10 rounded-lg bg-[#090c12] hover:bg-[#181d29] border border-[#1e2533] text-xs font-semibold text-[#d1d5db] hover:text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
  >
              <ExternalLink className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
              Open Public QR Verification Page (Privacy Safe)
            </button>}

          <div className="grid grid-cols-2 gap-3">
            <button
    type="button"
    onClick={handleDownloadPass}
    className="h-11 rounded-lg bg-[#090c12] hover:bg-[#181d29] border border-[#1e2533] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
  >
              <Download className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
              Save ID Pass
            </button>
            <button
    type="button"
    onClick={() => {
      onClose();
      onContact(donor);
    }}
    className="btn-sheen h-11 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs sm:text-sm font-bold cursor-pointer"
  >
              Contact Donor
            </button>
          </div>
        </div>}
    </ModalShell>;
}
export {
  DonorCardModal
};
