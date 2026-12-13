import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Droplet, X } from "lucide-react";
import { BLOOD_COMPONENTS, BLOOD_GROUPS } from "../../data/initialData";
import { getCompatibleDonorGroups } from "../../utils/matching";
import { sanitizeText } from "../../utils/security";
import { ModalShell } from "./ModalShell";
function RequestBloodModal({
  isOpen,
  onClose,
  onSubmit,
  donors,
  prefillHospital = "",
  prefillCity = "Chandigarh",
  prefillComponent = "Whole Blood"
}) {
  const [patientName, setPatientName] = useState("");
  const [patientIdentifier, setPatientIdentifier] = useState("");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [component, setComponent] = useState(prefillComponent);
  const [units, setUnits] = useState(2);
  const [hospital, setHospital] = useState(prefillHospital);
  const [city, setCity] = useState(prefillCity);
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [requiredByDate, setRequiredByDate] = useState("");
  const [urgency, setUrgency] = useState("Critical");
  const [notes, setNotes] = useState("");
  useEffect(() => {
    if (isOpen) {
      setHospital(prefillHospital);
      setCity(prefillCity || "Chandigarh");
      setComponent(prefillComponent || "Whole Blood");
    }
  }, [isOpen, prefillHospital, prefillCity, prefillComponent]);
  const compatibleGroups = getCompatibleDonorGroups(bloodGroup, component);
  const exactAvailableCount = donors.filter(
    (d) => d.discoverable !== false && d.bloodGroup === bloodGroup && d.available
  ).length;
  const compatibleAvailableCount = donors.filter(
    (d) => d.discoverable !== false && compatibleGroups.includes(d.bloodGroup) && d.available
  ).length;
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!patientName.trim() || !hospital.trim() || !city.trim() || !phone.trim()) {
      return;
    }
    onSubmit({
      patientName: sanitizeText(patientName, 80),
      patientIdentifier: patientIdentifier.trim() ? sanitizeText(patientIdentifier, 40) : void 0,
      bloodGroup,
      component,
      units,
      hospital: sanitizeText(hospital, 90),
      city: sanitizeText(city, 60),
      contactPerson: contactPerson.trim() ? sanitizeText(contactPerson, 70) : void 0,
      phone: sanitizeText(phone, 24),
      requiredByDate: requiredByDate || void 0,
      notes: notes.trim() ? sanitizeText(notes, 200) : void 0,
      urgency,
      lifecycleStage: "Pending",
      verifiedByAdmin: false
    });
    setPatientName("");
    setPatientIdentifier("");
    setHospital("");
    setContactPerson("");
    setPhone("");
    setRequiredByDate("");
    setNotes("");
    onClose();
  };
  return <ModalShell
    isOpen={isOpen}
    onClose={onClose}
    ariaLabel="Request Blood Urgently"
    maxWidthClass="max-w-lg"
  >
      <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#1e2533]">
        <div className="flex items-center gap-2.5">
          <Droplet className="w-5 h-5 text-[#e60000] fill-[#e60000]" aria-hidden="true" />
          <h2 className="text-lg font-extrabold">Request Blood Urgently</h2>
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

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="reqPatient" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Patient Name / Initials
            </label>
            <input
    id="reqPatient"
    type="text"
    required
    value={patientName}
    onChange={(e) => setPatientName(e.target.value)}
    placeholder="e.g. Ramesh K."
    className="w-full h-10 px-3.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none transition-colors"
  />
          </div>
          <div>
            <label htmlFor="reqPatientId" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Hospital Patient ID (Optional)
            </label>
            <input
    id="reqPatientId"
    type="text"
    value={patientIdentifier}
    onChange={(e) => setPatientIdentifier(e.target.value)}
    placeholder="e.g. WARD-4B / MRN"
    className="w-full h-10 px-3.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none transition-colors"
  />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label htmlFor="reqBlood" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Blood Group
            </label>
            <select
    id="reqBlood"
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
            <label htmlFor="reqComponent" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Component
            </label>
            <select
    id="reqComponent"
    value={component}
    onChange={(e) => setComponent(e.target.value)}
    className="w-full h-10 px-2.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-xs sm:text-sm text-white outline-none"
  >
              {BLOOD_COMPONENTS.map((comp) => <option key={comp} value={comp}>
                  {comp}
                </option>)}
            </select>
          </div>

          <div>
            <label htmlFor="reqUnits" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Units Needed
            </label>
            <input
    id="reqUnits"
    type="number"
    min={1}
    max={10}
    value={units}
    onChange={(e) => setUnits(Math.max(1, Number(e.target.value)))}
    className="w-full h-10 px-3.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white tabular-nums outline-none"
  />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="reqHospital" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Hospital Name
            </label>
            <input
    id="reqHospital"
    type="text"
    required
    value={hospital}
    onChange={(e) => setHospital(e.target.value)}
    placeholder="e.g. Civil Hospital, Sec 16"
    className="w-full h-10 px-3.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  />
          </div>
          <div>
            <label htmlFor="reqCity" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              City
            </label>
            <input
    id="reqCity"
    type="text"
    required
    value={city}
    onChange={(e) => setCity(e.target.value)}
    placeholder="e.g. Chandigarh"
    className="w-full h-10 px-3.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="reqUrgency" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Priority
            </label>
            <select
    id="reqUrgency"
    value={urgency}
    onChange={(e) => setUrgency(e.target.value)}
    className="w-full h-10 px-2.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-xs sm:text-sm text-white outline-none"
  >
              <option value="Critical">Critical (Immediate)</option>
              <option value="Urgent">Urgent (Within 6 hrs)</option>
              <option value="Standard">Standard (Scheduled)</option>
            </select>
          </div>

          <div>
            <label htmlFor="reqDateBy" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Required-By Date
            </label>
            <input
    id="reqDateBy"
    type="date"
    value={requiredByDate}
    onChange={(e) => setRequiredByDate(e.target.value)}
    className="w-full h-10 px-2.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-xs text-white outline-none"
  />
          </div>

          <div>
            <label htmlFor="reqContactPerson" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Contact Person
            </label>
            <input
    id="reqContactPerson"
    type="text"
    value={contactPerson}
    onChange={(e) => setContactPerson(e.target.value)}
    placeholder="Attendant / Doctor"
    className="w-full h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-xs sm:text-sm text-white outline-none"
  />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="reqPhone" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Coordinator Phone
            </label>
            <input
    id="reqPhone"
    type="tel"
    required
    value={phone}
    onChange={(e) => setPhone(e.target.value)}
    placeholder="+91 98765 43210"
    className="w-full h-10 px-3.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  />
          </div>
          <div>
            <label htmlFor="reqNotes" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Additional Clinical Note
            </label>
            <input
    id="reqNotes"
    type="text"
    value={notes}
    onChange={(e) => setNotes(e.target.value)}
    placeholder="e.g. Blood Bank Gate 2, Crossmatch ready"
    className="w-full h-10 px-3.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-xs sm:text-sm text-white outline-none"
  />
          </div>
        </div>

        <p className="text-xs text-[#8b95a5] bg-[#06080c] border border-[#1e2533] rounded-lg px-3.5 py-2.5 tabular-nums">
          {exactAvailableCount} exact {bloodGroup} · {compatibleAvailableCount} compatible ({compatibleGroups.join(", ")}) active donors in directory.
        </p>

        <motion.button
    type="submit"
    whileHover={{ scale: 1.015 }}
    whileTap={{ scale: 0.97 }}
    className="btn-sheen w-full h-11 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-sm font-bold transition-colors cursor-pointer"
  >
          Broadcast Blood Request
        </motion.button>
      </form>
    </ModalShell>;
}
export {
  RequestBloodModal
};
