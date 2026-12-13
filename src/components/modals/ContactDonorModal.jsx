import { useState } from "react";
import { motion } from "motion/react";
import { Bell, Check, Droplet, Lock, MessageCircle, Phone, X } from "lucide-react";
import { maskPhoneNumber } from "../../utils/security";
import { ModalShell } from "./ModalShell";
function ContactDonorModal({
  donor,
  onClose,
  onSendAlert
}) {
  const [alertSent, setAlertSent] = useState(false);
  const canShareDirectPhone = donor?.consentShareContact !== false;
  const waHref = donor && canShareDirectPhone ? `https://wa.me/${donor.phone.replace(/\D/g, "")}?text=${encodeURIComponent(
    `Hello ${donor.name}, I found your profile on BloodCare. We need urgent ${donor.bloodGroup} blood assistance.`
  )}` : "#";
  const handleDispatchAlert = () => {
    if (!donor) return;
    setAlertSent(true);
    onSendAlert(donor.name);
    window.setTimeout(() => {
      setAlertSent(false);
      onClose();
    }, 1100);
  };
  return <ModalShell
    isOpen={Boolean(donor)}
    onClose={onClose}
    ariaLabel={donor ? `Contact ${donor.name}` : "Contact Donor"}
    maxWidthClass="max-w-md"
  >
      {donor && <>
          <div className="flex items-start justify-between pb-4 mb-4 border-b border-[#1e2533]">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#e60000]/12 border border-[#e60000]/30 flex items-center justify-center">
                <Droplet className="w-5 h-5 text-[#e60000] fill-[#e60000]" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold">{donor.name}</h2>
                <p className="text-xs font-semibold text-[#ff5252]">
                  Blood Group: {donor.bloodGroup} · {donor.area ? `${donor.area}, ` : ""}
                  {donor.city}
                </p>
              </div>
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

          <p className="text-sm text-[#8b95a5] mb-4 leading-relaxed">
            {canShareDirectPhone ? "Community donor ready to assist in medical emergencies. Contact directly or send an immediate dispatch ping." : "This donor enabled privacy protection. Their direct phone number is masked\u2014send an in-app contact request ping to notify them safely."}
          </p>

          {canShareDirectPhone ? <div className="grid grid-cols-2 gap-3 mb-4">
              <motion.a
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.97 }}
    href={`tel:${donor.phone.replace(/\s+/g, "")}`}
    className="h-11 rounded-lg bg-[#181d29] hover:bg-[#22293a] border border-[#252e40] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
  >
                <Phone className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
                Call Now
              </motion.a>
              <motion.a
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.97 }}
    href={waHref}
    target="_blank"
    rel="noopener noreferrer"
    className="h-11 rounded-lg bg-[#181d29] hover:bg-[#22293a] border border-[#252e40] text-emerald-400 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
  >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                WhatsApp
              </motion.a>
            </div> : <div className="mb-4 p-3 rounded-lg bg-[#090c12] border border-[#1e2533] text-xs text-[#9ca3af] flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                Protected Contact:
              </span>
              <span className="font-mono-tabular text-white">{maskPhoneNumber(donor.phone)}</span>
            </div>}

          <motion.button
    type="button"
    whileHover={{ scale: 1.015 }}
    whileTap={{ scale: 0.97 }}
    onClick={handleDispatchAlert}
    disabled={alertSent}
    className={`btn-sheen w-full h-11 rounded-lg text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${alertSent ? "bg-emerald-600" : "bg-[#e60000] hover:bg-[#c40000]"}`}
  >
            {alertSent ? <>
                <Check className="w-4 h-4" aria-hidden="true" />
                {canShareDirectPhone ? `Alert Ping Sent to ${donor.name}` : `Contact Request Sent to ${donor.name}`}
              </> : <>
                <Bell className="w-4 h-4" aria-hidden="true" />
                {canShareDirectPhone ? "Dispatch Emergency Alert Ping" : "Send Private Contact Request"}
              </>}
          </motion.button>
        </>}
    </ModalShell>;
}
export {
  ContactDonorModal
};
