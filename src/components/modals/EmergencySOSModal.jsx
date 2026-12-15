import { motion } from "motion/react";
import { Droplet, MapPin, Phone, Siren, X } from "lucide-react";
import { ModalShell } from "./ModalShell";
function EmergencySOSModal({
  isOpen,
  onClose,
  onRequestBlood,
  onOpenEmergencyLocator
}) {
  return <ModalShell
    isOpen={isOpen}
    onClose={onClose}
    ariaLabel="24/7 Emergency Support"
    maxWidthClass="max-w-md"
  >
      <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#1e2533]">
        <div className="flex items-center gap-2.5">
          <Siren className="w-5 h-5 text-[#e60000]" aria-hidden="true" />
          <h2 className="text-lg font-extrabold">24/7 Emergency Support</h2>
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

      <p className="text-sm text-[#8b95a5] text-center mb-5 leading-relaxed">
        For acute trauma, emergency surgeries, or urgent hospital blood bank dispatch:
      </p>

      <motion.a
    whileTap={{ scale: 0.985 }}
    href="tel:+919876543210"
    className="btn-sheen w-full h-13 rounded-xl bg-[#e60000] hover:bg-[#c40000] text-white text-base font-extrabold inline-flex items-center justify-center gap-2.5 mb-4 transition-colors shadow-[0_8px_28px_rgba(230,0,0,0.4)]"
  >
        <Phone className="w-5 h-5" aria-hidden="true" />
        <span className="font-mono-tabular">+91 98765 43210</span>
      </motion.a>

      <div className="grid grid-cols-2 gap-3 mb-5 text-xs text-center">
        <div className="bg-[#090c12] border border-[#1e2533] rounded-lg p-3">
          <span className="text-[#8b95a5] block mb-0.5">Ambulance</span>
          <strong className="font-mono-tabular text-base text-white">108</strong>
        </div>
        <div className="bg-[#090c12] border border-[#1e2533] rounded-lg p-3">
          <span className="text-[#8b95a5] block mb-0.5">Blood Helpline</span>
          <strong className="font-mono-tabular text-base text-white">104</strong>
        </div>
      </div>

      <div className="space-y-2.5">
        <motion.button
    type="button"
    whileTap={{ scale: 0.985 }}
    onClick={() => {
      onClose();
      onRequestBlood();
    }}
    className="w-full h-11 rounded-lg bg-[#181d29] hover:bg-[#22293a] border border-[#252e40] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
  >
          <Droplet className="w-4 h-4 text-[#e60000]" aria-hidden="true" />
          Broadcast Digital Blood Request
        </motion.button>

        {onOpenEmergencyLocator && <motion.button
    type="button"
    whileTap={{ scale: 0.985 }}
    onClick={() => {
      onClose();
      onOpenEmergencyLocator();
    }}
    className="w-full h-11 rounded-lg bg-[#090c12] hover:bg-[#181d29] border border-[#1e2533] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
  >
            <MapPin className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
            Find Nearest Emergency Hospitals (Map)
          </motion.button>}
      </div>
    </ModalShell>;
}
export {
  EmergencySOSModal
};
