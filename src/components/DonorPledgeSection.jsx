import { useState } from "react";
import { motion } from "motion/react";
import { Award, HeartHandshake, MapPin } from "lucide-react";
import { BLOOD_GROUPS } from "../data/initialData";
import { validateCity, validateName } from "../utils/validation";
import { FieldMessage } from "./FormFieldFeedback";
import { SearchableCitySelect } from "./SearchableCitySelect";
import { SpotlightCard } from "./SpotlightCard";

function DonorPledgeSection({
  pledges,
  onAddPledge,
  onOpenCertificate
}) {
  const [name, setName] = useState("");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [city, setCity] = useState("Chandigarh");
  const [note, setNote] = useState("");
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const markTouched = (field) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const nameError = validateName(name);
  const cityError = validateCity(city);
  const showNameError = submitted || touched.name ? nameError : null;
  const showCityError = submitted || touched.city ? cityError : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTouched({ name: true, city: true });
    if (nameError || cityError) return;
    const created = onAddPledge({
      name: name.trim(),
      bloodGroup,
      city: city.trim(),
      note: note.trim() || void 0
    });
    setName("");
    setNote("");
    setTouched({});
    setSubmitted(false);
    onOpenCertificate(created);
  };
  return <section aria-label="Voluntary donor pledge wall">
      <SpotlightCard className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-6 sm:p-8">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-1.5">
              Take The Voluntary Pledge
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Sign the Donor Pledge &amp; Get Your Certificate
            </h2>
          </div>
          <p className="text-xs text-[#8b95a5] tabular-nums">
            {pledges.length + 1420} community pledges signed
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {
    /* Pledge Form */
  }
          <form
    noValidate
    onSubmit={handleSubmit}
    className="lg:col-span-5 bg-[#090c12] border border-[#1e2533] rounded-xl p-5 space-y-4 flex flex-col justify-between"
  >
            <div className="space-y-3.5">
              <div>
                <label htmlFor="pledgeName" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
                  Your Full Name <span className="text-[#ff5252]">*</span>
                </label>
                <input
    id="pledgeName"
    type="text"
    required
    value={name}
    onChange={(e) => {
      setName(e.target.value);
      markTouched("name");
    }}
    onBlur={() => markTouched("name")}
    placeholder="e.g. Aarav Malhotra"
    aria-invalid={Boolean(showNameError)}
    className={`w-full h-10 px-3.5 rounded-lg bg-[#06080c] border ${showNameError ? "border-red-500 focus:border-red-500" : name && !nameError ? "border-emerald-500/70 focus:border-emerald-500" : "border-[#1e2533] focus:border-[#e60000]"} text-sm text-white outline-none transition-colors`}
  />
                <FieldMessage error={showNameError} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="pledgeGroup" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
                    Blood Group
                  </label>
                  <select
    id="pledgeGroup"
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
                  <label htmlFor="pledgeCity" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
                    City <span className="text-[#ff5252]">*</span>
                  </label>
                  <SearchableCitySelect
                    id="pledgeCity"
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
                    ariaLabel="Pledge city"
                    placeholder="Select city..."
                  />
                  <FieldMessage error={showCityError} />
                </div>
              </div>

              <div>
                <label htmlFor="pledgeNote" className="block text-xs font-semibold text-[#9ca3af] mb-1.5">
                  Commitment Note (Optional)
                </label>
                <input
    id="pledgeNote"
    type="text"
    value={note}
    onChange={(e) => setNote(e.target.value)}
    placeholder="e.g. Ready to donate twice a year in Chandigarh"
    className="w-full h-10 px-3.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  />
              </div>
            </div>

            <motion.button
              type="submit"
              whileTap={{ scale: 0.985 }}
              className="btn-sheen w-full h-11 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <HeartHandshake className="w-4 h-4" aria-hidden="true" />
              Generate Pledge Certificate
            </motion.button>
          </form>

          {
    /* Community Pledge Wall */
  }
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {pledges.slice(0, 4).map((item) => <div
    key={item.id}
    className="bg-[#090c12] border border-[#1e2533] hover:border-[#e60000]/50 rounded-xl p-4 flex flex-col justify-between transition-colors"
  >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono-tabular text-xs font-bold text-[#8b95a5]">
                      {item.id} · {item.pledgedAt}
                    </span>
                    <span className="font-mono-tabular text-xs font-extrabold text-[#ff5252]">
                      {item.bloodGroup}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1">{item.name}</h3>
                  <p className="text-xs text-[#9ca3af] leading-relaxed mb-3">
                    {item.note || "Committed to supporting voluntary emergency blood donation."}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-[#1e2533] flex items-center justify-between text-xs">
                  <span className="text-[#8b95a5] inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#ff5252]" aria-hidden="true" />
                    {item.city}
                  </span>
                  <button
    type="button"
    onClick={() => onOpenCertificate(item)}
    className="text-[#ff5252] hover:underline font-semibold inline-flex items-center gap-1 cursor-pointer"
  >
                    <Award className="w-3.5 h-3.5" aria-hidden="true" />
                    View Certificate
                  </button>
                </div>
              </div>)}
          </div>
        </div>
      </SpotlightCard>
    </section>;
}
export {
  DonorPledgeSection
};
