import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Tent, X } from "lucide-react";
import { validateCity } from "../../utils/validation";
import { FieldMessage } from "../FormFieldFeedback";
import { SearchableCitySelect } from "../SearchableCitySelect";
import { ModalShell } from "./ModalShell";

function HostCampModal({ isOpen, onClose, onHostCamp }) {
  const [title, setTitle] = useState("");
  const [organizer, setOrganizer] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Chandigarh");
  const [date, setDate] = useState("Nov 14, 2026");
  const [timeRange, setTimeRange] = useState("9:30 AM - 4:00 PM");
  const [totalSlots, setTotalSlots] = useState(100);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTouched({});
      setSubmitted(false);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  const markTouched = (field) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const titleError =
    !title.trim()
      ? "Camp / drive title is required."
      : title.trim().length < 3
        ? "Camp title must be at least 3 characters."
        : null;
  const organizerError =
    !organizer.trim()
      ? "Organization or college name is required."
      : organizer.trim().length < 2
        ? "Organizer name must be at least 2 characters."
        : null;
  const cityError = validateCity(city);
  const addressError =
    !address.trim()
      ? "Venue address is required."
      : address.trim().length < 5
        ? "Please enter a complete venue address."
        : null;

  const showTitleError = submitted || touched.title ? titleError : null;
  const showOrganizerError = submitted || touched.organizer ? organizerError : null;
  const showCityError = submitted || touched.city ? cityError : null;
  const showAddressError = submitted || touched.address ? addressError : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitted(true);
    setTouched({ title: true, organizer: true, city: true, address: true });
    if (titleError || organizerError || cityError || addressError) {
      return;
    }
    setIsSubmitting(true);
    onHostCamp({
      title: title.trim(),
      organizer: organizer.trim(),
      address: address.trim(),
      city: city.trim(),
      date: date.trim() || "Upcoming Weekend",
      timeRange: timeRange.trim() || "9:00 AM - 4:00 PM",
      totalSlots: Math.max(20, Number(totalSlots) || 100)
    });
    setTitle("");
    setOrganizer("");
    setAddress("");
    setIsSubmitting(false);
    onClose();
  };

  const inputBorder = (err, val) =>
    err
      ? "border-red-500 focus:border-red-500"
      : val
        ? "border-emerald-500/70 focus:border-emerald-500"
        : "border-[#1e2533] focus:border-[#e60000]";

  return (
    <ModalShell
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

      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="campTitle" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
            Camp / Drive Title <span className="text-[#ff5252]">*</span>
          </label>
          <input
            id="campTitle"
            type="text"
            required
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              markTouched("title");
            }}
            onBlur={() => markTouched("title")}
            placeholder="e.g. IT Park Tech Community Drive"
            aria-invalid={Boolean(showTitleError)}
            className={`w-full h-10 px-3.5 rounded-lg bg-[#06080c] border ${inputBorder(showTitleError, title.trim() && !titleError)} text-sm text-white outline-none transition-colors`}
          />
          <FieldMessage error={showTitleError} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="campOrganizer" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              Organization / College <span className="text-[#ff5252]">*</span>
            </label>
            <input
              id="campOrganizer"
              type="text"
              required
              value={organizer}
              onChange={(e) => {
                setOrganizer(e.target.value);
                markTouched("organizer");
              }}
              onBlur={() => markTouched("organizer")}
              placeholder="e.g. Infosys & Red Cross"
              aria-invalid={Boolean(showOrganizerError)}
              className={`w-full h-10 px-3.5 rounded-lg bg-[#06080c] border ${inputBorder(showOrganizerError, organizer.trim() && !organizerError)} text-sm text-white outline-none transition-colors`}
            />
            <FieldMessage error={showOrganizerError} />
          </div>

          <div>
            <label htmlFor="campCity" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
              City <span className="text-[#ff5252]">*</span>
            </label>
            <SearchableCitySelect
              id="campCity"
              value={city}
              onChange={(val) => {
                setCity(val);
                markTouched("city");
              }}
              onBlur={() => markTouched("city")}
              error={showCityError}
              isValid={Boolean(city && !cityError)}
              required
              compact
              ariaLabel="Camp city"
              placeholder="Select city..."
            />
            <FieldMessage error={showCityError} />
          </div>
        </div>

        <div>
          <label htmlFor="campAddress" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
            Venue Address <span className="text-[#ff5252]">*</span>
          </label>
          <input
            id="campAddress"
            type="text"
            required
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              markTouched("address");
            }}
            onBlur={() => markTouched("address")}
            placeholder="e.g. Rajiv Gandhi IT Park Atrium, Phase 1"
            aria-invalid={Boolean(showAddressError)}
            className={`w-full h-10 px-3.5 rounded-lg bg-[#06080c] border ${inputBorder(showAddressError, address.trim() && !addressError)} text-sm text-white outline-none transition-colors`}
          />
          <FieldMessage error={showAddressError} />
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
          disabled={isSubmitting}
          whileTap={{ scale: 0.985 }}
          className="btn-sheen w-full h-11 rounded-lg bg-[#e60000] hover:bg-[#c40000] disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
        >
          {isSubmitting ? "Publishing Camp..." : "Publish Donation Camp"}
        </motion.button>
      </form>
    </ModalShell>
  );
}
export {
  HostCampModal
};
