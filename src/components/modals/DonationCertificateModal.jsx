import { Award, Building2, Calendar, CheckCircle2, Download, ExternalLink, Printer, ShieldAlert, X } from "lucide-react";
import { QrCodeGraphic } from "../QrCodeGraphic";
import { ModalShell } from "./ModalShell";
function DonationCertificateModal({
  record,
  onClose,
  onOpenVerification,
  onDownloadSuccess
}) {
  const canIssue = Boolean(record && record.verified && record.certificateId);
  const verifyUrl = record?.certificateId && typeof window !== "undefined" ? `${window.location.origin}/#verify/certificate/${record.certificateId}` : `bloodcare://verify/certificate/${record?.certificateId ?? "none"}`;
  const handlePrintPdf = () => {
    if (!canIssue) return;
    window.print();
    onDownloadSuccess?.(record.certificateId);
  };
  const handleDownloadSvg = () => {
    if (!record || !canIssue || !record.certificateId) return;
    const safeName = record.donorName.replace(/[<>&"']/g, "");
    const safeCenter = record.centerName.replace(/[<>&"']/g, "");
    const safeDate = record.date.replace(/[<>&"']/g, "");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="560" viewBox="0 0 880 560">
  <defs>
    <linearGradient id="certBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#22080d"/>
      <stop offset="55%" stop-color="#0f141e"/>
      <stop offset="100%" stop-color="#06080c"/>
    </linearGradient>
  </defs>
  <rect width="880" height="560" rx="24" fill="url(#certBg)"/>
  <rect x="24" y="24" width="832" height="512" rx="18" fill="none" stroke="#e60000" stroke-opacity="0.55" stroke-width="2"/>
  <text x="60" y="84" fill="#ff5252" font-family="sans-serif" font-size="14" font-weight="700" letter-spacing="3">BLOODCARE OFFICIAL DONATION CERTIFICATE</text>
  <text x="60" y="114" fill="#8b95a5" font-family="monospace" font-size="13">CERTIFICATE ID: ${record.certificateId} \xB7 RECORD: ${record.id}</text>
  <rect x="720" y="60" width="96" height="58" rx="12" fill="#e60000"/>
  <text x="768" y="97" text-anchor="middle" fill="#ffffff" font-family="monospace" font-size="24" font-weight="800">${record.bloodGroup}</text>
  <text x="60" y="196" fill="#9ca3af" font-family="sans-serif" font-size="16">This officially certifies that</text>
  <text x="60" y="254" fill="#ffffff" font-family="sans-serif" font-size="40" font-weight="800">${safeName}</text>
  <text x="60" y="304" fill="#d1d5db" font-family="sans-serif" font-size="17">completed a verified ${record.component} donation (${record.units} unit) at</text>
  <text x="60" y="334" fill="#ffffff" font-family="sans-serif" font-size="20" font-weight="700">${safeCenter}</text>
  <line x1="60" y1="408" x2="820" y2="408" stroke="#1e2533" stroke-width="1.5"/>
  <text x="60" y="454" fill="#10b981" font-family="sans-serif" font-size="15" font-weight="700">VERIFIED COMPLETED DONATION</text>
  <text x="60" y="482" fill="#8b95a5" font-family="sans-serif" font-size="13">Donation Date: ${safeDate} \xB7 BloodCare Regional Network</text>
  <text x="820" y="468" text-anchor="end" fill="#ffffff" font-family="sans-serif" font-size="17" font-weight="800">Every Drop Saves Lives</text>
</svg>`;
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `BloodCare-Certificate-${record.certificateId}.svg`;
    link.click();
    URL.revokeObjectURL(url);
    onDownloadSuccess?.(record.certificateId);
  };
  return <ModalShell
    isOpen={Boolean(record)}
    onClose={onClose}
    ariaLabel="Official Donation Certificate"
    maxWidthClass="max-w-xl"
  >
      {record && <div className="space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#1e2533] print:hidden">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-[#e60000]" aria-hidden="true" />
              <h2 className="text-base font-extrabold text-white">Verified Donation Certificate</h2>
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

          {!canIssue ? <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-6 text-center space-y-2">
              <ShieldAlert className="w-8 h-8 text-amber-400 mx-auto" aria-hidden="true" />
              <h3 className="text-sm font-bold text-white">Certificate Unavailable</h3>
              <p className="text-xs text-[#d1d5db]">
                Certificates are strictly issued only after blood bank staff verify a completed donation.
              </p>
            </div> : <>
              <div
    id="printable-certificate"
    className="on-dark relative rounded-2xl border border-[#e60000]/50 bg-gradient-to-br from-[#23090d] via-[#10141d] to-[#07090e] p-6 sm:p-8 shadow-[0_24px_56px_rgba(230,0,0,0.2)] overflow-hidden"
  >
                <div className="flex items-start justify-between gap-4 mb-6">
                  <div>
                    <p className="text-[11px] font-bold tracking-wider uppercase text-[#ff6b6b]">
                      Official Certificate of Blood Donation
                    </p>
                    <p className="font-mono-tabular text-xs text-[#8b95a5] mt-1">
                      Certificate ID: {record.certificateId} · Record {record.id}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-[#e60000] flex items-center justify-center font-mono-tabular text-lg font-extrabold text-white shrink-0">
                    {record.bloodGroup}
                  </div>
                </div>

                <p className="text-xs text-[#9ca3af] mb-1">Proudly awarded to</p>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">
                  {record.donorName}
                </h3>
                <p className="text-xs sm:text-sm text-[#d1d5db] leading-relaxed mb-6">
                  In recognition of a verified <strong className="text-white">{record.component}</strong> donation ({record.units} unit), helping save lives across our regional hospital network.
                </p>

                <div className="flex flex-wrap items-end justify-between gap-4 pt-4 border-t border-white/10">
                  <div className="space-y-1.5 text-xs">
                    <p className="flex items-center gap-1.5 text-[#d1d5db]">
                      <Building2 className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                      <span>{record.centerName}</span>
                    </p>
                    <p className="flex items-center gap-1.5 text-[#d1d5db]">
                      <Calendar className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                      <span className="tabular-nums">{record.date}</span>
                    </p>
                    <p className="flex items-center gap-1.5 text-emerald-400 font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Medically Verified &amp; Completed</span>
                    </p>
                  </div>

                  <div className="flex flex-col items-center gap-1">
                    <QrCodeGraphic
    value={verifyUrl}
    size={72}
    label={`QR verification for certificate ${record.certificateId}`}
  />
                    <span className="text-[10px] font-mono-tabular text-[#8b95a5]">
                      Scan to verify
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 print:hidden">
                <button
    type="button"
    onClick={handlePrintPdf}
    className="btn-sheen h-11 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
  >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  Save / Print PDF
                </button>
                <button
    type="button"
    onClick={handleDownloadSvg}
    className="h-11 rounded-lg bg-[#090c12] hover:bg-[#181d29] border border-[#1e2533] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
  >
                  <Download className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
                  Download SVG
                </button>
                <button
    type="button"
    onClick={() => {
      onClose();
      onOpenVerification(record.certificateId);
    }}
    className="h-11 rounded-lg bg-[#090c12] hover:bg-[#181d29] border border-[#1e2533] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
  >
                  <ExternalLink className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
                  Verify QR
                </button>
              </div>
            </>}
        </div>}
    </ModalShell>;
}
export {
  DonationCertificateModal
};
