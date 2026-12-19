import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { CheckCircle2, UserPlus, X } from "lucide-react";
import { BLOOD_GROUPS } from "../../data/initialData";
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

function RegisterDonorModal({
  isOpen,
  onClose,
  onRegister
}) {
  const [name, setName] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [age, setAge] = useState(24);
  const [phone, setPhone] = useState("");
  const [lastDonationIso, setLastDonationIso] = useState("");
  const [available, setAvailable] = useState(true);
  const [discoverable, setDiscoverable] = useState(true);
  const [consentShareContact, setConsentShareContact] = useState(false);

  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);

  useEffect(() => {
    if (!isOpen) {
      setIsSubmitting(false);
      setSuccessMsg(null);
    }
  }, [isOpen]);

  const markTouched = (field) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const nameError = validateName(name);
  const ageNum = Number(age);
  const ageError =
    Number.isNaN(ageNum) || ageNum < 18 || ageNum > 65
      ? "Donor age must be between 18 and 65."
      : null;
  const bloodError = validateBloodGroup(bloodGroup);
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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitAttempted(true);

    if (nameError || ageError || bloodError || cityError || phoneError) {
      return;
    }

    setIsSubmitting(true);
    const formattedPhone = formatIndianMobile(phone);
    onRegister({
      name: sanitizeText(name, 80),
      bloodGroup,
      city: sanitizeText(city, 60),
      area: area.trim() ? sanitizeText(area, 60) : undefined,
      age: Math.max(18, Math.min(65, ageNum || 24)),
      phone: formattedPhone,
      available,
      lastDonated: lastDonationIso ? `Last donated ${lastDonationIso}` : "New volunteer",
      lastDonationIso: lastDonationIso || undefined,
      discoverable,
      consentShareContact
    });

    setSuccessMsg(`Registered ${sanitizeText(name, 80)} (${bloodGroup}) in ${city}!`);
    setName("");
    setBloodGroup("");
    setCity("");
    setArea("");
    setAge(24);
    setPhone("");
    setLastDonationIso("");
    setAvailable(true);
    setDiscoverable(true);
    setConsentShareContact(false);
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

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label htmlFor="regDonorName" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Full Name <span className="text-[#ff5252]">*</span>
            </label>
            <div className="relative">
              <input
                id="regDonorName"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  markTouched("name");
                }}
                onBlur={() => markTouched("name")}
                aria-invalid={showError("name", nameError)}
                placeholder="e.g. Jaswinder Singh"
                className={`w-full h-10 px-3.5 pr-8 rounded-lg bg-[#06080c] border text-sm text-white outline-none ${borderClass("name", name, nameError)}`}
              />
              {showValid("name", name, nameError) && (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              )}
            </div>
            {showError("name", nameError) && <FieldMessage error={nameError} />}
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
              onChange={(e) => {
                setAge(e.target.value);
                markTouched("age");
              }}
              onBlur={() => markTouched("age")}
              className={`w-full h-10 px-3 rounded-lg bg-[#06080c] border text-sm text-white tabular-nums outline-none ${borderClass("age", String(age), ageError)}`}
            />
            {showError("age", ageError) && <FieldMessage error={ageError} />}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="regDonorBlood" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Blood Group <span className="text-[#ff5252]">*</span>
            </label>
            <select
              id="regDonorBlood"
              value={bloodGroup}
              onChange={(e) => {
                setBloodGroup(e.target.value);
                markTouched("bloodGroup");
              }}
              onBlur={() => markTouched("bloodGroup")}
              aria-invalid={showError("bloodGroup", bloodError)}
              className={`w-full h-10 px-3 rounded-lg bg-[#06080c] border text-sm text-white outline-none ${borderClass("bloodGroup", bloodGroup, bloodError)}`}
            >
              <option value="">Select group</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
            {showError("bloodGroup", bloodError) && <FieldMessage error={bloodError} />}
          </div>
          <div>
            <label htmlFor="regDonorCity" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              City <span className="text-[#ff5252]">*</span>
            </label>
            <SearchableCitySelect
              id="regDonorCity"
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
              Mobile Number <span className="text-[#ff5252]">*</span>
            </label>
            <div className="relative">
              <input
                id="regDonorPhone"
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
                className={`w-full h-10 px-3.5 pr-8 rounded-lg bg-[#06080c] border text-sm text-white outline-none ${borderClass("phone", phone, phoneError)}`}
              />
              {showValid("phone", phone, phoneError) && (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              )}
            </div>
            {showError("phone", phoneError) && <FieldMessage error={phoneError} />}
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
          {isSubmitting ? "Saving Donor Profile..." : "Save & Join Network"}
        </motion.button>
      </form>
    </ModalShell>
  );
}

export { RegisterDonorModal };
