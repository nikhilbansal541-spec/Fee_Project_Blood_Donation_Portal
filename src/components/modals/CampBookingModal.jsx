import { useState } from "react";
import { motion } from "motion/react";
import { Calendar, CheckCircle2, MapPin, Tent, X } from "lucide-react";
import { ModalShell } from "./ModalShell";
const TIME_SLOTS = [
  "09:00 AM - 11:00 AM",
  "11:00 AM - 01:00 PM",
  "02:00 PM - 04:00 PM"
];
function CampBookingModal({
  camp,
  onClose,
  onConfirmBooking
}) {
  const [donorName, setDonorName] = useState("");
  const [slotTime, setSlotTime] = useState(TIME_SLOTS[0]);
  const [passCode, setPassCode] = useState(null);
  const handleClose = () => {
    setPassCode(null);
    setDonorName("");
    onClose();
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!camp || !donorName.trim()) return;
    const generatedPass = "CAMP-" + Math.floor(1e5 + Math.random() * 9e5);
    onConfirmBooking(camp.id, `${camp.date} (${slotTime})`, donorName.trim());
    setPassCode(generatedPass);
  };
  return <ModalShell
    isOpen={Boolean(camp)}
    onClose={handleClose}
    ariaLabel={camp ? `Book slot at ${camp.title}` : "Book Camp Slot"}
    maxWidthClass="max-w-md"
  >
      {camp && <>
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#1e2533]">
            <div className="flex items-center gap-2.5">
              <Tent className="w-5 h-5 text-[#e60000]" aria-hidden="true" />
              <h2 className="text-lg font-extrabold">{camp.title}</h2>
            </div>
            <button
    type="button"
    aria-label="Close modal"
    onClick={handleClose}
    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#8b95a5] hover:text-white hover:bg-[#181d29] cursor-pointer"
  >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="bg-[#090c12] border border-[#1e2533] rounded-xl p-4 mb-5 space-y-1.5 text-xs">
            <p className="font-bold text-white text-sm">{camp.organizer}</p>
            <p className="text-[#8b95a5] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
              {camp.address}
            </p>
            <p className="text-emerald-400 flex items-center gap-1.5 font-semibold">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              {camp.date} · {camp.timeRange}
            </p>
          </div>

          {passCode ? <motion.div
    initial={{ opacity: 0, scale: 0.94 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ type: "spring", stiffness: 320, damping: 24 }}
    className="bg-emerald-500/10 border border-emerald-500/35 rounded-xl p-5 text-center space-y-3"
  >
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-white">Slot Reserved for {donorName}</p>
                <p className="text-xs text-[#9ca3af] mt-1">
                  Show this entry code at the camp reception desk:
                </p>
              </div>
              <p className="font-mono-tabular text-lg font-extrabold text-emerald-400 tracking-wider">
                {passCode}
              </p>
              <button
    type="button"
    onClick={handleClose}
    className="w-full h-10 rounded-lg bg-[#181d29] hover:bg-[#252e40] text-white text-xs font-bold cursor-pointer"
  >
                Done
              </button>
            </motion.div> : <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="campDonorName" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
                  Donor Full Name
                </label>
                <input
    id="campDonorName"
    type="text"
    required
    value={donorName}
    onChange={(e) => setDonorName(e.target.value)}
    placeholder="Enter your name"
    className="w-full h-10 px-3.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  />
              </div>

              <div>
                <label htmlFor="campSlotTime" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
                  Preferred Time Window
                </label>
                <select
    id="campSlotTime"
    value={slotTime}
    onChange={(e) => setSlotTime(e.target.value)}
    className="w-full h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  >
                  {TIME_SLOTS.map((slot) => <option key={slot} value={slot}>
                      {slot}
                    </option>)}
                </select>
              </div>

              <motion.button
    type="submit"
    whileHover={{ scale: 1.015 }}
    whileTap={{ scale: 0.97 }}
    className="btn-sheen w-full h-11 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-sm font-bold transition-colors cursor-pointer"
  >
                Reserve Free Donor Slot
              </motion.button>
            </form>}
        </>}
    </ModalShell>;
}
export {
  CampBookingModal
};
