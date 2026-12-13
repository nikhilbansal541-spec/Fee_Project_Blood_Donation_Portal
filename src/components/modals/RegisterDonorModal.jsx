import { useState } from "react";
import { motion } from "motion/react";
import { UserPlus, X } from "lucide-react";
import { BLOOD_GROUPS } from "../../data/initialData";
import { sanitizeText } from "../../utils/security";
import { ModalShell } from "./ModalShell";
function RegisterDonorModal({
  isOpen,
  onClose,
  onRegister
}) {
  const [name, setName] = useState("");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [age, setAge] = useState(24);
  const [phone, setPhone] = useState("");
  const [lastDonationIso, setLastDonationIso] = useState("");
  const [available, setAvailable] = useState(true);
  const [discoverable, setDiscoverable] = useState(true);
  const [consentShareContact, setConsentShareContact] = useState(false);
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !city.trim()) return;
    onRegister({
      name: sanitizeText(name, 80),
      bloodGroup,
      city: sanitizeText(city, 60),
      area: area.trim() ? sanitizeText(area, 60) : void 0,
      age: Math.max(18, Math.min(65, Number(age) || 24)),
      phone: phone.trim() || "+91 98765 43210",
      available,
      lastDonated: lastDonationIso ? `Last donated ${lastDonationIso}` : "New volunteer",
      lastDonationIso: lastDonationIso || void 0,
      discoverable,
      consentShareContact
    });
    setName("");
    setCity("");
    setArea("");
    setAge(24);
    setPhone("");
    setLastDonationIso("");
    setAvailable(true);
    setDiscoverable(true);
    setConsentShareContact(false);
    onClose();
  };
  return <ModalShell
    isOpen={isOpen}
    onClose={onClose}
    ariaLabel="Register as Blood Donor"
    maxWidthClass="max-w-md"
  >
      <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#1e2533]">
        <div className="flex items-center gap-2.5">
          <UserPlus className="w-5 h-5 text-[#e60000]" aria-hidden="true" />
          <h2 className="text-lg font-extrabold">Register as Blood Donor</h2>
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
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label htmlFor="regDonorName" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Full Name
            </label>
            <input
    id="regDonorName"
    type="text"
    required
    value={name}
    onChange={(e) => setName(e.target.value)}
    placeholder="e.g. Jaswinder Singh"
    className="w-full h-10 px-3.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  />
          </div>
          <div>
            <label htmlFor="regDonorAge" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Age (18–65)
            </label>
            <input
    id="regDonorAge"
    type="number"
    min={18}
    max={65}
    value={age}
    onChange={(e) => setAge(Number(e.target.value))}
    className="w-full h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white tabular-nums outline-none"
  />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label htmlFor="regDonorBlood" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Blood Group
            </label>
            <select
    id="regDonorBlood"
    value={bloodGroup}
    onChange={(e) => setBloodGroup(e.target.value)}
    className="w-full h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  >
              {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>
                  {bg}
                </option>)}
            </select>
          </div>
          <div>
            <label htmlFor="regDonorCity" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              City
            </label>
            <input
    id="regDonorCity"
    type="text"
    required
    value={city}
    onChange={(e) => setCity(e.target.value)}
    placeholder="Chandigarh"
    className="w-full h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  />
          </div>
          <div>
            <label htmlFor="regDonorArea" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Area / Sector
            </label>
            <input
    id="regDonorArea"
    type="text"
    value={area}
    onChange={(e) => setArea(e.target.value)}
    placeholder="Sector 16"
    className="w-full h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="regDonorPhone" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Phone Number (Protected)
            </label>
            <input
    id="regDonorPhone"
    type="tel"
    value={phone}
    onChange={(e) => setPhone(e.target.value)}
    placeholder="+91 98765 43210"
    className="w-full h-10 px-3.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  />
          </div>
          <div>
            <label htmlFor="regDonorLastDate" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Last Donation (Optional)
            </label>
            <input
    id="regDonorLastDate"
    type="date"
    value={lastDonationIso}
    onChange={(e) => setLastDonationIso(e.target.value)}
    className="w-full h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-xs text-white outline-none"
  />
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <label className="flex items-center gap-2.5 text-xs text-[#d1d5db] cursor-pointer select-none">
            <input
    type="checkbox"
    checked={available}
    onChange={(e) => setAvailable(e.target.checked)}
    className="w-4 h-4 accent-[#e60000]"
  />
            <span>Mark me as immediately available for emergency donations</span>
          </label>

          <label className="flex items-center gap-2.5 text-xs text-[#d1d5db] cursor-pointer select-none">
            <input
    type="checkbox"
    checked={discoverable}
    onChange={(e) => setDiscoverable(e.target.checked)}
    className="w-4 h-4 accent-[#e60000]"
  />
            <span>Consent to appear in BloodCare donor search (city &amp; area only)</span>
          </label>

          <label className="flex items-center gap-2.5 text-xs text-[#9ca3af] cursor-pointer select-none">
            <input
    type="checkbox"
    checked={consentShareContact}
    onChange={(e) => setConsentShareContact(e.target.checked)}
    className="w-4 h-4 accent-[#e60000]"
  />
            <span>Allow verified requesters to see direct call/WhatsApp options</span>
          </label>
        </div>

        <motion.button
    type="submit"
    whileHover={{ scale: 1.015 }}
    whileTap={{ scale: 0.97 }}
    className="btn-sheen w-full h-11 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-sm font-bold transition-colors cursor-pointer"
  >
          Save &amp; Join Network
        </motion.button>
      </form>
    </ModalShell>;
}
export {
  RegisterDonorModal
};
