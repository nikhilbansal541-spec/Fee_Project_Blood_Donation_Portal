import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { Award, CheckCircle2, Download, MapPin, ShieldCheck, X } from "lucide-react";
import { ModalShell } from "./ModalShell";
function PledgeCertificateModal({
  pledge,
  onClose,
  onDownloadSuccess
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [8, -8]), {
    stiffness: 240,
    damping: 22
  });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-8, 8]), {
    stiffness: 240,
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
  const handleDownloadSvg = () => {
    if (!pledge) return;
    const safeName = pledge.name.replace(/[<>&"']/g, "");
    const safeCity = pledge.city.replace(/[<>&"']/g, "");
    const safeDate = pledge.pledgedAt.replace(/[<>&"']/g, "");
    const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="520" viewBox="0 0 840 520">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1e090d"/>
      <stop offset="50%" stop-color="#0d1118"/>
      <stop offset="100%" stop-color="#06080c"/>
    </linearGradient>
  </defs>
  <rect width="840" height="520" rx="24" fill="url(#bg)"/>
  <rect x="20" y="20" width="800" height="480" rx="18" fill="none" stroke="#e60000" stroke-opacity="0.45" stroke-width="2"/>
  <text x="56" y="78" fill="#ff5252" font-family="sans-serif" font-size="14" font-weight="700" letter-spacing="3">BLOODCARE VOLUNTARY DONOR PLEDGE</text>
  <text x="56" y="106" fill="#8b95a5" font-family="monospace" font-size="13">CERTIFICATE ID: ${pledge.id}</text>
  <rect x="694" y="56" width="90" height="56" rx="12" fill="#e60000"/>
  <text x="739" y="92" text-anchor="middle" fill="#ffffff" font-family="monospace" font-size="24" font-weight="800">${pledge.bloodGroup}</text>
  <text x="56" y="190" fill="#9ca3af" font-family="sans-serif" font-size="16">This certifies that</text>
  <text x="56" y="248" fill="#ffffff" font-family="sans-serif" font-size="42" font-weight="800">${safeName}</text>
  <text x="56" y="295" fill="#d1d5db" font-family="sans-serif" font-size="17">has pledged to support voluntary blood donation and emergency response in ${safeCity}.</text>
  <line x1="56" y1="380" x2="784" y2="380" stroke="#1e2533" stroke-width="1.5"/>
  <text x="56" y="425" fill="#10b981" font-family="sans-serif" font-size="15" font-weight="700">VERIFIED PLEDGE MEMBER</text>
  <text x="56" y="452" fill="#8b95a5" font-family="sans-serif" font-size="13">Issued: ${safeDate} \xB7 BloodCare Network</text>
  <text x="784" y="440" text-anchor="end" fill="#ffffff" font-family="sans-serif" font-size="18" font-weight="800">Every Drop Saves Lives</text>
</svg>`;
    const blob = new Blob([svgContent], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `BloodCare-Pledge-${pledge.id}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    onDownloadSuccess?.();
  };
  return <ModalShell
    isOpen={Boolean(pledge)}
    onClose={onClose}
    ariaLabel={pledge ? `Donor Pledge Certificate for ${pledge.name}` : "Donor Pledge Certificate"}
    maxWidthClass="max-w-lg"
  >
      {pledge && <div className="space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#1e2533]">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-[#e60000]" aria-hidden="true" />
              <h2 className="text-base font-extrabold text-white">Voluntary Donor Pledge Certificate</h2>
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

          <div style={{ perspective: 950 }}>
            <motion.div
    onMouseMove={handleMouseMove}
    onMouseLeave={handleMouseLeave}
    style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
    className="holo-card relative rounded-2xl border border-[#e60000]/45 bg-gradient-to-br from-[#23090d] via-[#10141d] to-[#07090e] p-6 sm:p-7 shadow-[0_24px_56px_rgba(230,0,0,0.22)] overflow-hidden"
  >
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <p className="text-[11px] font-bold tracking-wider uppercase text-[#ff6b6b]">
                    Official Pledge of Compassion
                  </p>
                  <p className="font-mono-tabular text-xs text-[#8b95a5] mt-0.5">
                    Certificate ID: {pledge.id}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-[#e60000] flex items-center justify-center font-mono-tabular text-lg font-extrabold text-white shadow-[0_0_20px_rgba(230,0,0,0.6)] shrink-0">
                  {pledge.bloodGroup}
                </div>
              </div>

              <p className="text-xs text-[#9ca3af] mb-1">Presented in honor of</p>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">
                {pledge.name}
              </h3>
              <p className="text-xs text-[#d1d5db] leading-relaxed mb-5">
                {pledge.note || "Committed to supporting voluntary blood donation and answering urgent community calls."}
              </p>

              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  Signed {pledge.pledgedAt}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#d1d5db]">
                  <MapPin className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                  {pledge.city}
                </span>
                <span className="inline-flex items-center gap-1 text-[#9ca3af]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                  BloodCare Verified
                </span>
              </div>
            </motion.div>
          </div>

          <button
    type="button"
    onClick={handleDownloadSvg}
    className="btn-sheen w-full h-11 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
  >
            <Download className="w-4 h-4" aria-hidden="true" />
            Download Certificate (.SVG)
          </button>
        </div>}
    </ModalShell>;
}
export {
  PledgeCertificateModal
};
