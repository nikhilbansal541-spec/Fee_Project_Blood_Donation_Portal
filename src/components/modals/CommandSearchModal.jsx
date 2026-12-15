import { useMemo, useState } from "react";
import {
  Building2,
  ClipboardCheck,
  Droplet,
  MapPin,
  Search,
  Siren,
  Tent,
  UserPlus,
  X
} from "lucide-react";
import { REGIONAL_BLOOD_BANKS } from "../../data/bloodBanks";
import { ModalShell } from "./ModalShell";
function CommandSearchModal({
  isOpen,
  onClose,
  donors,
  camps,
  onNavigate,
  onOpenLocator,
  onSelectDonor,
  onSelectCamp,
  onRequestBlood,
  onOpenEligibility,
  onEmergencySOS
}) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const matchedDonors = useMemo(
    () => donors.filter(
      (d) => !q || d.name.toLowerCase().includes(q) || d.city.toLowerCase().includes(q) || d.bloodGroup.toLowerCase().includes(q)
    ).slice(0, 4),
    [donors, q]
  );
  const matchedBanks = useMemo(
    () => REGIONAL_BLOOD_BANKS.filter(
      (b) => !q || b.name.toLowerCase().includes(q) || b.city.toLowerCase().includes(q)
    ).slice(0, 3),
    [q]
  );
  const matchedCamps = useMemo(
    () => camps.filter(
      (c) => !q || c.title.toLowerCase().includes(q) || c.city.toLowerCase().includes(q)
    ).slice(0, 3),
    [camps, q]
  );
  const closeAnd = (fn) => {
    setQuery("");
    onClose();
    fn();
  };
  return <ModalShell
    isOpen={isOpen}
    onClose={onClose}
    ariaLabel="Quick Search BloodCare"
    maxWidthClass="max-w-xl"
  >
      <div className="flex items-center gap-3 pb-3 mb-4 border-b border-[#1e2533]">
        <Search className="w-5 h-5 text-[#ff5252] shrink-0" aria-hidden="true" />
        <input
    type="text"
    autoFocus
    value={query}
    onChange={(e) => setQuery(e.target.value)}
    placeholder="Search donors, blood group (O+), hospitals, camps..."
    className="flex-1 bg-transparent text-sm text-white placeholder-[#6b7280] outline-none"
  />
        <button
    type="button"
    aria-label="Close search"
    onClick={onClose}
    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#8b95a5] hover:text-white hover:bg-[#181d29] cursor-pointer"
  >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-5 max-h-[60vh] overflow-y-auto pr-1">
        {
    /* Quick Actions */
  }
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#8b95a5] mb-2">
            Quick Actions
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
    type="button"
    onClick={() => closeAnd(onRequestBlood)}
    className="p-2.5 rounded-lg bg-[#090c12] hover:bg-[#181d29] border border-[#1e2533] text-xs font-semibold text-white flex items-center gap-2 cursor-pointer"
  >
              <Droplet className="w-4 h-4 text-[#e60000]" aria-hidden="true" />
              Request Blood
            </button>
            <button
    type="button"
    onClick={() => closeAnd(() => (onOpenLocator ? onOpenLocator("all") : onNavigate("locator")))}
    className="p-2.5 rounded-lg bg-[#090c12] hover:bg-[#181d29] border border-[#1e2533] text-xs font-semibold text-white flex items-center gap-2 cursor-pointer"
  >
              <MapPin className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
              Hospital &amp; Blood Bank Map
            </button>
            <button
    type="button"
    onClick={() => closeAnd(onOpenEligibility)}
    className="p-2.5 rounded-lg bg-[#090c12] hover:bg-[#181d29] border border-[#1e2533] text-xs font-semibold text-white flex items-center gap-2 cursor-pointer"
  >
              <ClipboardCheck className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              Eligibility Check
            </button>
            <button
    type="button"
    onClick={() => closeAnd(onEmergencySOS)}
    className="p-2.5 rounded-lg bg-[#090c12] hover:bg-[#181d29] border border-[#1e2533] text-xs font-semibold text-[#ff6b6b] flex items-center gap-2 cursor-pointer"
  >
              <Siren className="w-4 h-4" aria-hidden="true" />
              24/7 SOS
            </button>
          </div>
        </div>

        {
    /* Donors */
  }
        {matchedDonors.length > 0 && <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8b95a5]">
                Verified Donors
              </p>
              <button
    type="button"
    onClick={() => closeAnd(() => onNavigate("donors"))}
    className="text-[11px] text-[#ff5252] font-semibold hover:underline cursor-pointer"
  >
                All Donors
              </button>
            </div>
            <div className="space-y-1.5">
              {matchedDonors.map((d) => <button
    key={d.id}
    type="button"
    onClick={() => closeAnd(() => onSelectDonor(d))}
    className="w-full px-3 py-2.5 rounded-lg bg-[#090c12] hover:bg-[#181d29] border border-[#1e2533] flex items-center justify-between text-left cursor-pointer"
  >
                  <div className="flex items-center gap-2.5">
                    <UserPlus className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-bold text-white">{d.name}</p>
                      <p className="text-[11px] text-[#8b95a5]">{d.city}</p>
                    </div>
                  </div>
                  <span className="font-mono-tabular text-xs font-extrabold text-[#ff5252]">
                    {d.bloodGroup}
                  </span>
                </button>)}
            </div>
          </div>}

        {
    /* Blood Banks */
  }
        {matchedBanks.length > 0 && <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#8b95a5] mb-2">
              Regional Blood Banks
            </p>
            <div className="space-y-1.5">
              {matchedBanks.map((b) => <button
    key={b.id}
    type="button"
    onClick={() => closeAnd(() => onNavigate("home"))}
    className="w-full px-3 py-2.5 rounded-lg bg-[#090c12] hover:bg-[#181d29] border border-[#1e2533] flex items-center justify-between text-left cursor-pointer"
  >
                  <div className="flex items-center gap-2.5">
                    <Building2 className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-bold text-white">{b.name}</p>
                      <p className="text-[11px] text-[#8b95a5]">{b.address}</p>
                    </div>
                  </div>
                  <span className="text-[11px] text-emerald-400 font-semibold">24/7</span>
                </button>)}
            </div>
          </div>}

        {
    /* Camps */
  }
        {matchedCamps.length > 0 && <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#8b95a5] mb-2">
              Upcoming Blood Drives
            </p>
            <div className="space-y-1.5">
              {matchedCamps.map((c) => <button
    key={c.id}
    type="button"
    onClick={() => closeAnd(() => onSelectCamp(c))}
    className="w-full px-3 py-2.5 rounded-lg bg-[#090c12] hover:bg-[#181d29] border border-[#1e2533] flex items-center justify-between text-left cursor-pointer"
  >
                  <div className="flex items-center gap-2.5">
                    <Tent className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-bold text-white">{c.title}</p>
                      <p className="text-[11px] text-[#8b95a5]">{c.date} · {c.city}</p>
                    </div>
                  </div>
                  <span className="text-[11px] text-[#ff5252] font-semibold">Book Slot</span>
                </button>)}
            </div>
          </div>}
      </div>
    </ModalShell>;
}
export {
  CommandSearchModal
};
