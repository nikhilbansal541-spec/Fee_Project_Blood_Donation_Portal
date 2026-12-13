import { useState } from "react";
import { motion } from "motion/react";
import { Tent, X } from "lucide-react";
import { ModalShell } from "./ModalShell";
function HostCampModal({ isOpen, onClose, onHostCamp }) {
  const [title, setTitle] = useState("");
  const [organizer, setOrganizer] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Chandigarh");
  const [date, setDate] = useState("Nov 14, 2026");
  const [timeRange, setTimeRange] = useState("9:30 AM - 4:00 PM");
  const [totalSlots, setTotalSlots] = useState(100);
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !organizer.trim() || !address.trim() || !city.trim()) return;
    onHostCamp({
      title: title.trim(),
      organizer: organizer.trim(),
      address: address.trim(),
      city: city.trim(),
      date: date.trim() || "Upcoming Weekend",
      timeRange: timeRange.trim() || "9:00 AM - 4:00 PM",
      totalSlots: Math.max(20, totalSlots)
    });
    setTitle("");
    setOrganizer("");
    setAddress("");
    onClose();
  };
  return <ModalShell
    isOpen={isOpen}
    onClose={onClose}
    ariaLabel="Organize a Blood Donation Camp"
    maxWidthClass="max-w-lg"
  >
      <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#1e2533]">
        <div className="flex items-center gap-2.5">
          <Tent className="w-5 h-5 text-[#e60000]" aria-hidden="true" />
          <h2 className="text-lg font-extrabold text-white">Organize a Blood Donation Camp</h2>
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

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="campTitle" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
            Camp / Drive Title
          </label>
          <input
    id="campTitle"
    type="text"
    required
    value={title}
    onChange={(e) => setTitle(e.target.value)}
    placeholder="e.g. IT Park Tech Community Drive"
    className="w-full h-10 px-3.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="campOrganizer" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Organization / College
            </label>
            <input
    id="campOrganizer"
    type="text"
    required
    value={organizer}
    onChange={(e) => setOrganizer(e.target.value)}
    placeholder="e.g. Infosys & Red Cross"
    className="w-full h-10 px-3.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  />
          </div>

          <div>
            <label htmlFor="campCity" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              City
            </label>
            <input
    id="campCity"
    type="text"
    required
    value={city}
    onChange={(e) => setCity(e.target.value)}
    placeholder="Chandigarh"
    className="w-full h-10 px-3.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  />
          </div>
        </div>

        <div>
          <label htmlFor="campAddress" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
            Venue Address
          </label>
          <input
    id="campAddress"
    type="text"
    required
    value={address}
    onChange={(e) => setAddress(e.target.value)}
    placeholder="e.g. Rajiv Gandhi IT Park Atrium, Phase 1"
    className="w-full h-10 px-3.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="campDate" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Target Date
            </label>
            <input
    id="campDate"
    type="text"
    required
    value={date}
    onChange={(e) => setDate(e.target.value)}
    className="w-full h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-xs text-white outline-none"
  />
          </div>

          <div>
            <label htmlFor="campTime" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Time Window
            </label>
            <input
    id="campTime"
    type="text"
    required
    value={timeRange}
    onChange={(e) => setTimeRange(e.target.value)}
    className="w-full h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-xs text-white outline-none"
  />
          </div>

          <div>
            <label htmlFor="campSlots" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Donor Capacity
            </label>
            <input
    id="campSlots"
    type="number"
    min={20}
    max={500}
    value={totalSlots}
    onChange={(e) => setTotalSlots(Number(e.target.value))}
    className="w-full h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white tabular-nums outline-none"
  />
          </div>
        </div>

        <motion.button
    type="submit"
    whileHover={{ scale: 1.015 }}
    whileTap={{ scale: 0.97 }}
    className="btn-sheen w-full h-11 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-sm font-bold cursor-pointer"
  >
          Publish Donation Camp
        </motion.button>
      </form>
    </ModalShell>;
}
export {
  HostCampModal
};
