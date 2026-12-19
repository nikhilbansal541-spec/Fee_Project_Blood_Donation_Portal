import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { CheckCircle2, Droplet, X } from "lucide-react";
import { BLOOD_COMPONENTS, BLOOD_GROUPS } from "../../data/initialData";
import { getCompatibleDonorGroups } from "../../utils/matching";
import { sanitizeText } from "../../utils/security";
import {
  formatIndianMobile,
  validateBloodGroup,
  validateCity,
  validateIndianMobile,
  validateName
} from "../../utils/validation";
import { FieldMessage } from "../FormFieldFeedback";
import { SearchableCitySelect } from "../SearchableCitySelect";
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

  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setHospital(prefillHospital);
      setCity(prefillCity || "Chandigarh");
      setComponent(prefillComponent || "Whole Blood");
      setTouched({});
      setSubmitAttempted(false);
      setIsSubmitting(false);
      setSuccessMsg(null);
    }
  }, [isOpen, prefillHospital, prefillCity, prefillComponent]);

  const markTouched = (field) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const patientError = validateName(patientName, { label: "Patient name" });
  const bloodError = validateBloodGroup(bloodGroup);
  const hospitalError = !hospital.trim()
    ? "Hospital name is required."
    : hospital.trim().length < 3
      ? "Enter a valid hospital name (at least 3 characters)."
      : null;
  const cityError = validateCity(city);
  const phoneError = validateIndianMobile(phone);

  const showError = (field, err) =>
    Boolean((submitAttempted || touched[field]) && err);
  const showValid = (field, val, err) =>
    Boolean(
      (submitAttempted || touched[field] || String(val ?? "").trim().length > 0) &&
        !err &&
        String(val ?? "").trim().length > 0
    );

  const borderClass = (field, val, err) => {
    if (showError(field, err)) return "border-red-500 focus:border-red-500";
    if (showValid(field, val, err)) return "border-emerald-500/70 focus:border-emerald-500";
    return "border-[#1e2533] focus:border-[#e60000]";
  };

  const compatibleGroups = bloodGroup ? getCompatibleDonorGroups(bloodGroup, component) : [];
  const exactAvailableCount = donors.filter(
    (d) => d.discoverable !== false && d.bloodGroup === bloodGroup && d.available
  ).length;
  const compatibleAvailableCount = donors.filter(
    (d) => d.discoverable !== false && compatibleGroups.includes(d.bloodGroup) && d.available
  ).length;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitAttempted(true);

    if (patientError || bloodError || hospitalError || cityError || phoneError) {
      return;
    }

    setIsSubmitting(true);
    onSubmit({
      patientName: sanitizeText(patientName, 80),
      patientIdentifier: patientIdentifier.trim() ? sanitizeText(patientIdentifier, 40) : undefined,
      bloodGroup,
      component,
      units,
      hospital: sanitizeText(hospital, 90),
      city: sanitizeText(city, 60),
      contactPerson: contactPerson.trim() ? sanitizeText(contactPerson, 70) : undefined,
      phone: formatIndianMobile(phone),
      requiredByDate: requiredByDate || undefined,
      notes: notes.trim() ? sanitizeText(notes, 200) : undefined,
      urgency,
      lifecycleStage: "Pending",
      verifiedByAdmin: false
    });

    setSuccessMsg(`Blood request broadcast for ${sanitizeText(patientName, 80)} in ${city}.`);
    setPatientName("");
    setPatientIdentifier("");
    setHospital("");
    setContactPerson("");
    setPhone("");
    setRequiredByDate("");
    setNotes("");
    setTouched({});
    setSubmitAttempted(false);

    window.setTimeout(() => {
      setIsSubmitting(false);
      setSuccessMsg(null);
      onClose();
    }, 450);
  };

  return (
    <ModalShell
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

      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="reqPatient" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Patient Name / Initials <span className="text-[#ff5252]">*</span>
            </label>
            <input
              id="reqPatient"
              type="text"
              value={patientName}
              onChange={(e) => {
                setPatientName(e.target.value);
                markTouched("patientName");
              }}
              onBlur={() => markTouched("patientName")}
              aria-invalid={showError("patientName", patientError)}
              placeholder="e.g. Ramesh K."
              className={`w-full h-10 px-3.5 rounded-lg bg-[#06080c] border text-sm text-white outline-none transition-colors ${borderClass("patientName", patientName, patientError)}`}
            />
            {showError("patientName", patientError) && <FieldMessage error={patientError} />}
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
              Blood Group <span className="text-[#ff5252]">*</span>
            </label>
            <select
              id="reqBlood"
              value={bloodGroup}
              onChange={(e) => {
                setBloodGroup(e.target.value);
                markTouched("bloodGroup");
              }}
              onBlur={() => markTouched("bloodGroup")}
              className={`w-full h-10 px-3 rounded-lg bg-[#06080c] border text-sm text-white outline-none ${borderClass("bloodGroup", bloodGroup, bloodError)}`}
            >
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
            {showError("bloodGroup", bloodError) && <FieldMessage error={bloodError} />}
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
              {BLOOD_COMPONENTS.map((comp) => (
                <option key={comp} value={comp}>
                  {comp}
                </option>
              ))}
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
              Hospital Name <span className="text-[#ff5252]">*</span>
            </label>
            <input
              id="reqHospital"
              type="text"
              value={hospital}
              onChange={(e) => {
                setHospital(e.target.value);
                markTouched("hospital");
              }}
              onBlur={() => markTouched("hospital")}
              aria-invalid={showError("hospital", hospitalError)}
              placeholder="e.g. Civil Hospital, Sec 16"
              className={`w-full h-10 px-3.5 rounded-lg bg-[#06080c] border text-sm text-white outline-none ${borderClass("hospital", hospital, hospitalError)}`}
            />
            {showError("hospital", hospitalError) && <FieldMessage error={hospitalError} />}
          </div>
          <div>
            <label htmlFor="reqCity" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              City <span className="text-[#ff5252]">*</span>
            </label>
            <SearchableCitySelect
              id="reqCity"
              compact
              required
              value={city}
              placeholder="Select city..."
              onChange={(nextCity) => {
                setCity(nextCity);
                markTouched("city");
              }}
              onBlur={() => markTouched("city")}
              error={showError("city", cityError) ? cityError : null}
              isValid={showValid("city", city, cityError)}
            />
            {showError("city", cityError) && <FieldMessage error={cityError} />}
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
              Coordinator Mobile <span className="text-[#ff5252]">*</span>
            </label>
            <input
              id="reqPhone"
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                markTouched("phone");
              }}
              onBlur={() => markTouched("phone")}
              aria-invalid={showError("phone", phoneError)}
              placeholder="e.g. 9876543210"
              className={`w-full h-10 px-3.5 rounded-lg bg-[#06080c] border text-sm text-white outline-none ${borderClass("phone", phone, phoneError)}`}
            />
            {showError("phone", phoneError) && <FieldMessage error={phoneError} />}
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

        {successMsg && (
          <div className="p-3 rounded-lg bg-emerald-500/12 border border-emerald-500/40 text-xs text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{successMsg}</span>
          </div>
        )}

        <motion.button
          type="submit"
          disabled={isSubmitting}
          whileTap={isSubmitting ? undefined : { scale: 0.985 }}
          className="btn-sheen w-full h-11 rounded-lg bg-[#e60000] hover:bg-[#c40000] disabled:opacity-60 text-white text-sm font-bold transition-colors cursor-pointer"
        >
          {isSubmitting ? "Broadcasting Request..." : "Broadcast Blood Request"}
        </motion.button>
      </form>
    </ModalShell>
  );
}

export { RequestBloodModal };
