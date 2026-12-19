import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpDown,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Droplet,
  Edit3,
  History,
  MapPin,
  Search,
  ShieldCheck,
  UserPlus,
  X
} from "lucide-react";
import { BLOOD_GROUPS } from "../../data/initialData";
import { getCompatibleDonorGroups } from "../../utils/matching";
import { validateCity } from "../../utils/validation";
import { DonorLeaderboardSection } from "../DonorLeaderboardSection";
import { DonorVitalsSection } from "../DonorVitalsSection";
import { FieldMessage } from "../FormFieldFeedback";
import { SearchableCitySelect } from "../SearchableCitySelect";
import { SpotlightCard } from "../SpotlightCard";
import { ModalShell } from "../modals/ModalShell";
const PAGE_SIZE = 6;
function DonorsView({
  donors,
  donationRecords = [],
  initialBloodFilter = "all",
  initialCityFilter = "all",
  onContactDonor,
  onViewDonorCard,
  onToggleAvailability,
  onUpdateDonor,
  onOpenCertificate,
  onRegisterDonor
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [areaFilter, setAreaFilter] = useState("");
  const [bloodFilter, setBloodFilter] = useState(initialBloodFilter);
  const [cityFilter, setCityFilter] = useState(initialCityFilter);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [includeCompatible, setIncludeCompatible] = useState(false);
  const [sortBy, setSortBy] = useState("donations_desc");
  const [page, setPage] = useState(1);
  const [editingDonor, setEditingDonor] = useState(null);
  const [editCity, setEditCity] = useState("");
  const [editCityTouched, setEditCityTouched] = useState(false);
  const [editArea, setEditArea] = useState("");
  const [editAvailable, setEditAvailable] = useState(true);
  const [editDiscoverable, setEditDiscoverable] = useState(true);
  const [editConsentContact, setEditConsentContact] = useState(true);
  const [historyTarget, setHistoryTarget] = useState(null);
  useEffect(() => {
    setBloodFilter(initialBloodFilter);
    setPage(1);
  }, [initialBloodFilter]);
  useEffect(() => {
    setCityFilter(initialCityFilter);
    setPage(1);
  }, [initialCityFilter]);
  const discoverableDonors = useMemo(
    () => donors.filter((d) => d.discoverable !== false),
    [donors]
  );
  const cities = useMemo(
    () => ["all", ...Array.from(new Set(discoverableDonors.map((d) => d.city)))],
    [discoverableDonors]
  );
  const compatibleSet = useMemo(() => {
    if (bloodFilter === "all" || !includeCompatible) return null;
    return new Set(getCompatibleDonorGroups(bloodFilter, "Red Cells (PRBC)"));
  }, [bloodFilter, includeCompatible]);
  const filteredDonors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const areaQ = areaFilter.trim().toLowerCase();
    const normalizedCityFilter = String(cityFilter ?? "all").trim().toLowerCase();
    const list = discoverableDonors.filter((donor) => {
      const matchesText = !q || donor.name.toLowerCase().includes(q) || donor.city.toLowerCase().includes(q) || (donor.area?.toLowerCase().includes(q) ?? false);
      const matchesArea = !areaQ || (donor.area?.toLowerCase().includes(areaQ) ?? false) || donor.city.toLowerCase().includes(areaQ);
      const matchesBlood = bloodFilter === "all" || donor.bloodGroup === bloodFilter || (compatibleSet ? compatibleSet.has(donor.bloodGroup) : false);
      const matchesCity = normalizedCityFilter === "all" || donor.city.trim().toLowerCase() === normalizedCityFilter;
      const matchesAvail = !onlyAvailable || donor.available;
      const matchesVerified = !onlyVerified || donor.verified;
      return matchesText && matchesArea && matchesBlood && matchesCity && matchesAvail && matchesVerified;
    });
    return [...list].sort((a, b) => {
      if (sortBy === "donations_desc") return b.donationsCount - a.donationsCount;
      if (sortBy === "available_first") return Number(b.available) - Number(a.available) || b.donationsCount - a.donationsCount;
      if (sortBy === "name_asc") return a.name.localeCompare(b.name);
      return a.city.localeCompare(b.city);
    });
  }, [
    discoverableDonors,
    searchQuery,
    areaFilter,
    bloodFilter,
    compatibleSet,
    cityFilter,
    onlyAvailable,
    onlyVerified,
    sortBy
  ]);
  const totalPages = Math.max(1, Math.ceil(filteredDonors.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedDonors = filteredDonors.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const resetFilters = () => {
    setSearchQuery("");
    setAreaFilter("");
    setBloodFilter("all");
    setCityFilter("all");
    setOnlyAvailable(false);
    setOnlyVerified(false);
    setIncludeCompatible(false);
    setSortBy("donations_desc");
    setPage(1);
  };
  const openEditDonor = (donor) => {
    setEditingDonor(donor);
    setEditCity(donor.city);
    setEditCityTouched(false);
    setEditArea(donor.area ?? "");
    setEditAvailable(donor.available);
    setEditDiscoverable(donor.discoverable !== false);
    setEditConsentContact(donor.consentShareContact !== false);
  };
  const editCityError = editCityTouched ? validateCity(editCity) : null;
  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingDonor || !onUpdateDonor) return;
    setEditCityTouched(true);
    if (validateCity(editCity)) return;
    onUpdateDonor(editingDonor.id, {
      city: editCity.trim(),
      area: editArea.trim() || void 0,
      available: editAvailable,
      discoverable: editDiscoverable,
      consentShareContact: editConsentContact
    });
    setEditingDonor(null);
  };
  const targetRecords = historyTarget ? donationRecords.filter(
    (r) => r.donorId === historyTarget.id || r.donorName.toLowerCase() === historyTarget.name.toLowerCase()
  ) : [];
  return <div className="space-y-7">
      <motion.section
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    className="text-center pt-4"
  >
        <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-2">
          BloodCare Community
        </p>
        <h1 className="text-[clamp(2rem,4.5vw,3.5rem)] font-extrabold tracking-tight text-white mb-2">
          Our <span className="text-crimson-shimmer">Donors.</span>
        </h1>
        <p className="text-sm sm:text-base text-[#8b95a5] max-w-xl mx-auto">
          Discover consented community volunteers by blood group, compatibility, city, area, or verified status.
        </p>
      </motion.section>

      <DonorLeaderboardSection
    donors={discoverableDonors}
    onViewDonorCard={onViewDonorCard}
  />

      {
    /* Search & Filter Toolbar */
  }
      <motion.section
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
    className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-4 sm:p-5 space-y-4"
  >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="relative lg:col-span-4">
            <Search
    className="w-4 h-4 text-[#8b95a5] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
    aria-hidden="true"
  />
            <input
    type="text"
    value={searchQuery}
    onChange={(e) => {
      setSearchQuery(e.target.value);
      setPage(1);
    }}
    placeholder="Search donor by name or city..."
    aria-label="Search donor by name or city"
    className="w-full h-11 pl-10 pr-4 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white placeholder-[#6b7280] outline-none transition-colors"
  />
          </div>

          <div className="lg:col-span-2">
            <input
    type="text"
    value={areaFilter}
    onChange={(e) => {
      setAreaFilter(e.target.value);
      setPage(1);
    }}
    placeholder="Area / Sector..."
    aria-label="Filter by area"
    className="w-full h-11 px-3.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white placeholder-[#6b7280] outline-none transition-colors"
  />
          </div>

          <div className="lg:col-span-2">
            <select
    value={bloodFilter}
    onChange={(e) => {
      setBloodFilter(e.target.value);
      setPage(1);
    }}
    aria-label="Filter by blood group"
    className="w-full h-11 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none cursor-pointer"
  >
              <option value="all">All Blood Groups</option>
              {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>
                  {bg}
                </option>)}
            </select>
          </div>

          <div className="lg:col-span-2">
            <div className="relative">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#8b95a5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <select
    value={sortBy}
    onChange={(e) => setSortBy(e.target.value)}
    aria-label="Sort donors"
    className="w-full h-11 pl-8 pr-3 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-xs font-semibold text-white outline-none cursor-pointer"
  >
                <option value="donations_desc">Most Donations</option>
                <option value="available_first">Available First</option>
                <option value="name_asc">Name (A–Z)</option>
                <option value="city_asc">City (A–Z)</option>
              </select>
            </div>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.985 }}
            onClick={onRegisterDonor}
    className="btn-sheen lg:col-span-2 h-11 px-4 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
  >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            Join as Donor
          </motion.button>
        </div>

        {
    /* Toggle Chips & City Filters */
  }
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#1e2533]">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-[#8b95a5] mr-1">City:</span>
            <div className="w-52 sm:w-56">
              <SearchableCitySelect
                id="donorFilterCity"
                value={cityFilter}
                onChange={(nextCity) => {
                  setCityFilter(nextCity);
                  setPage(1);
                }}
                allowAllOption
                allOptionLabel="All Cities"
                allOptionValue="all"
                compact
                ariaLabel="Filter donors by city"
                placeholder="All Cities"
              />
            </div>
            {cities.map((city) => {
    const isActive = cityFilter.trim().toLowerCase() === city.trim().toLowerCase();
    return <button
      key={city}
      type="button"
      onClick={() => {
        setCityFilter(city);
        setPage(1);
      }}
      className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${isActive ? "text-white" : "text-[#9ca3af] hover:text-white"}`}
    >
                  {isActive && <motion.span
      layoutId="donorCityTab"
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="absolute inset-0 rounded-lg bg-[#e60000]"
    />}
                  {!isActive && <span className="absolute inset-0 rounded-lg bg-[#06080c] border border-[#1e2533] -z-10" />}
                  <span className="relative z-10">
                    {city === "all" ? "All Cities" : city}
                  </span>
                </button>;
  })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
    type="button"
    onClick={() => {
      setOnlyAvailable((prev) => !prev);
      setPage(1);
    }}
    aria-pressed={onlyAvailable}
    className={`h-8 px-3 rounded-lg border text-xs font-semibold whitespace-nowrap cursor-pointer ${onlyAvailable ? "bg-[#e60000]/15 border-[#e60000] text-white" : "bg-[#06080c] border-[#1e2533] text-[#9ca3af] hover:text-white"}`}
  >
              Available Only
            </button>
            <button
    type="button"
    onClick={() => {
      setOnlyVerified((prev) => !prev);
      setPage(1);
    }}
    aria-pressed={onlyVerified}
    className={`h-8 px-3 rounded-lg border text-xs font-semibold whitespace-nowrap cursor-pointer ${onlyVerified ? "bg-emerald-500/15 border-emerald-500/60 text-emerald-300" : "bg-[#06080c] border-[#1e2533] text-[#9ca3af] hover:text-white"}`}
  >
              Verified Only
            </button>
            {bloodFilter !== "all" && <button
    type="button"
    onClick={() => {
      setIncludeCompatible((prev) => !prev);
      setPage(1);
    }}
    aria-pressed={includeCompatible}
    className={`h-8 px-3 rounded-lg border text-xs font-semibold whitespace-nowrap cursor-pointer ${includeCompatible ? "bg-[#e60000]/15 border-[#e60000] text-white" : "bg-[#06080c] border-[#1e2533] text-[#9ca3af] hover:text-white"}`}
  >
                + Compatible Groups
              </button>}
          </div>
        </div>
      </motion.section>

      {includeCompatible && bloodFilter !== "all" && <p className="text-xs text-[#9ca3af] bg-[#12161f] border border-[#1e2533] rounded-xl px-4 py-2.5">
          Showing RBC-compatible donor groups for <strong className="text-white">{bloodFilter}</strong>:{" "}
          <span className="font-mono-tabular text-[#ff5252] font-bold">
            {Array.from(compatibleSet ?? []).join(", ")}
          </span>
          . Compatibility suggestions are informational only — hospital crossmatching is mandatory prior to transfusion.
        </p>}

      {
    /* Results Count */
  }
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#8b95a5] px-1">
        <span className="tabular-nums">
          Showing {pagedDonors.length} of {filteredDonors.length} discoverable donors (Page {safePage} of {totalPages})
        </span>
        {(searchQuery || areaFilter || bloodFilter !== "all" || cityFilter !== "all" || onlyAvailable || onlyVerified || includeCompatible) && <button
    type="button"
    onClick={resetFilters}
    className="text-[#ff5252] font-semibold hover:underline cursor-pointer"
  >
            Reset Filters
          </button>}
      </div>

      {
    /* Donors Grid */
  }
      {pagedDonors.length === 0 ? <motion.div
    initial={{ opacity: 0, scale: 0.97 }}
    animate={{ opacity: 1, scale: 1 }}
    className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-10 text-center"
  >
          <p className="text-base font-bold text-white mb-1">No donors match your search</p>
          <p className="text-sm text-[#8b95a5] mb-5">
            Try clearing your city/area filter or enabling compatible blood group suggestions.
          </p>
          <button
    type="button"
    onClick={resetFilters}
    className="px-5 py-2.5 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-sm font-bold cursor-pointer"
  >
            Show All Donors
          </button>
        </motion.div> : <>
          <motion.section
    layout
    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
  >
            <AnimatePresence mode="popLayout">
              {pagedDonors.map((donor, idx) => <motion.article
    key={donor.id}
    layout
    initial={{ opacity: 0, scale: 0.94, y: 14 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0.92 }}
    transition={{
      type: "spring",
      stiffness: 320,
      damping: 26,
      delay: Math.min(idx * 0.03, 0.2)
    }}
  >
                  <SpotlightCard className="group h-full bg-[#12161f] hover:bg-[#181d29] border border-[#1e2533] hover:border-[#e60000]/65 rounded-2xl p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-[#e60000]/12 border border-[#e60000]/30 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110">
                          <Droplet className="w-6 h-6 text-[#e60000] fill-[#e60000] animate-heartbeat" aria-hidden="true" />
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
    type="button"
    onClick={() => setHistoryTarget(donor)}
    title="View Donation History"
    className="h-8 px-2 rounded-lg bg-[#090c12] hover:bg-[#1e2533] border border-[#1e2533] text-[11px] font-semibold text-[#d1d5db] inline-flex items-center gap-1 cursor-pointer"
  >
                            <History className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                            History
                          </button>
                          <button
    type="button"
    onClick={() => onViewDonorCard(donor)}
    title="View Digital Donor Pass & QR"
    className="h-8 px-2.5 rounded-lg bg-[#090c12] hover:bg-[#1e2533] border border-[#1e2533] text-[11px] font-semibold text-[#d1d5db] inline-flex items-center gap-1 cursor-pointer"
  >
                            <CreditCard className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                            ID Pass
                          </button>
                          <span className="blood-badge-glow font-mono-tabular text-lg font-extrabold text-[#ff5252] px-1.5 py-0.5 rounded">
                            {donor.bloodGroup}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <h2 className="text-lg font-bold text-white flex items-center gap-1.5">
                          {donor.name}
                          {donor.verified && <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" aria-label="Verified donor" />}
                        </h2>
                        {onUpdateDonor && <button
    type="button"
    onClick={() => openEditDonor(donor)}
    title="Edit donor profile & privacy"
    aria-label={`Edit ${donor.name}`}
    className="text-[#8b95a5] hover:text-white p-1 rounded cursor-pointer"
  >
                            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#8b95a5] mb-4">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#9ca3af]" aria-hidden="true" />
                          {donor.area ? `${donor.area}, ` : ""}
                          {donor.city}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{donor.donationsCount} donations</span>
                        {donor.lastDonated && <>
                            <span aria-hidden="true">·</span>
                            <span>{donor.lastDonated}</span>
                          </>}
                      </div>

                      <div className="pt-3 border-t border-[#1e2533] flex items-center justify-between gap-2 text-xs font-semibold">
                        {donor.available ? <span className="inline-flex items-center gap-1.5 text-emerald-400">
                            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                            Available
                          </span> : <span className="inline-flex items-center gap-1.5 text-amber-400">
                            <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                            Cooling period
                          </span>}

                        <button
    type="button"
    onClick={() => onToggleAvailability(donor.id)}
    className="text-[11px] font-semibold text-[#8b95a5] hover:text-white underline cursor-pointer"
  >
                          Toggle Status
                        </button>
                      </div>
                    </div>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.985 }}
                      onClick={() => onContactDonor(donor)}
    className="mt-5 w-full h-11 rounded-lg border border-[#e60000] text-[#ff5252] hover:bg-[#e60000] hover:text-white text-sm font-bold transition-colors duration-150 cursor-pointer"
  >
                      Contact Donor
                    </motion.button>
                  </SpotlightCard>
                </motion.article>)}
            </AnimatePresence>
          </motion.section>

          {
    /* Pagination */
  }
          {totalPages > 1 && <div className="flex items-center justify-center gap-2 pt-2 pb-4">
              <button
    type="button"
    disabled={safePage === 1}
    onClick={() => setPage((p) => Math.max(1, p - 1))}
    className="h-9 px-3 rounded-lg bg-[#12161f] border border-[#1e2533] disabled:opacity-40 text-xs font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
  >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => <button
    key={num}
    type="button"
    onClick={() => setPage(num)}
    className={`w-9 h-9 rounded-lg text-xs font-bold font-mono-tabular cursor-pointer ${num === safePage ? "bg-[#e60000] text-white" : "bg-[#12161f] border border-[#1e2533] text-[#9ca3af] hover:text-white"}`}
  >
                  {num}
                </button>)}
              <button
    type="button"
    disabled={safePage === totalPages}
    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
    className="h-9 px-3 rounded-lg bg-[#12161f] border border-[#1e2533] disabled:opacity-40 text-xs font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
  >
                Next
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>}
        </>}

      <DonorVitalsSection />

      {
    /* Edit Donor Modal */
  }
      <ModalShell
    isOpen={Boolean(editingDonor)}
    onClose={() => setEditingDonor(null)}
    ariaLabel="Edit Donor Profile"
    maxWidthClass="max-w-md"
  >
        {editingDonor && <form noValidate onSubmit={handleSaveEdit} className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#1e2533]">
              <h2 className="text-base font-extrabold text-white">
                Edit Profile · {editingDonor.name}
              </h2>
              <button
    type="button"
    onClick={() => setEditingDonor(null)}
    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#8b95a5] hover:text-white cursor-pointer"
  >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="editDonorCity" className="block text-xs font-semibold text-[#9ca3af] mb-1">
                  City <span className="text-[#ff5252]">*</span>
                </label>
                <SearchableCitySelect
                  id="editDonorCity"
                  value={editCity}
                  onChange={(val) => {
                    setEditCity(val);
                    setEditCityTouched(true);
                  }}
                  onBlur={() => setEditCityTouched(true)}
                  error={editCityError}
                  isValid={Boolean(editCity && !validateCity(editCity))}
                  required
                  compact
                  ariaLabel="Donor city"
                  placeholder="Select city..."
                />
                <FieldMessage error={editCityError} />
              </div>
              <div>
                <label htmlFor="editDonorArea" className="block text-xs font-semibold text-[#9ca3af] mb-1">Area / Sector</label>
                <input
    id="editDonorArea"
    type="text"
    value={editArea}
    onChange={(e) => setEditArea(e.target.value)}
    placeholder="Sector 16"
    className="w-full h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  />
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs text-[#d1d5db] cursor-pointer">
                <input
    type="checkbox"
    checked={editAvailable}
    onChange={(e) => setEditAvailable(e.target.checked)}
    className="w-4 h-4 accent-[#e60000]"
  />
                Available for emergency blood requests
              </label>
              <label className="flex items-center gap-2 text-xs text-[#d1d5db] cursor-pointer">
                <input
    type="checkbox"
    checked={editDiscoverable}
    onChange={(e) => setEditDiscoverable(e.target.checked)}
    className="w-4 h-4 accent-[#e60000]"
  />
                Discoverable in public donor search (hide to deactivate)
              </label>
              <label className="flex items-center gap-2 text-xs text-[#9ca3af] cursor-pointer">
                <input
    type="checkbox"
    checked={editConsentContact}
    onChange={(e) => setEditConsentContact(e.target.checked)}
    className="w-4 h-4 accent-[#e60000]"
  />
                Allow direct phone/WhatsApp contact options
              </label>
            </div>

            <button
    type="submit"
    className="btn-sheen w-full h-10 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-sm font-bold cursor-pointer"
  >
              Save Changes
            </button>
          </form>}
      </ModalShell>

      {
    /* Donor History Modal */
  }
      <ModalShell
    isOpen={Boolean(historyTarget)}
    onClose={() => setHistoryTarget(null)}
    ariaLabel="Donor Donation History"
    maxWidthClass="max-w-md"
  >
        {historyTarget && <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#1e2533]">
              <div>
                <h2 className="text-base font-extrabold text-white">{historyTarget.name}</h2>
                <p className="text-xs text-[#8b95a5]">
                  {historyTarget.bloodGroup} · {historyTarget.donationsCount} Total Donations
                </p>
              </div>
              <button
    type="button"
    onClick={() => setHistoryTarget(null)}
    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#8b95a5] hover:text-white cursor-pointer"
  >
                <X className="w-4 h-4" />
              </button>
            </div>

            {targetRecords.length === 0 ? <p className="text-xs text-[#8b95a5] py-4 text-center">
                No individual verified center records logged yet for this profile.
              </p> : <div className="space-y-2.5">
                {targetRecords.map((rec) => <div
    key={rec.id}
    className="bg-[#090c12] border border-[#1e2533] rounded-xl p-3.5 flex items-center justify-between gap-3 text-xs"
  >
                    <div>
                      <p className="font-bold text-white">{rec.centerName}</p>
                      <p className="text-[#8b95a5] tabular-nums">
                        {rec.component} · {rec.units} unit · {rec.date}
                      </p>
                    </div>
                    {rec.verified && rec.certificateId && onOpenCertificate && <button
    type="button"
    onClick={() => {
      setHistoryTarget(null);
      onOpenCertificate(rec);
    }}
    className="px-3 py-1.5 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
  >
                        <Award className="w-3.5 h-3.5" aria-hidden="true" />
                        Certificate
                      </button>}
                  </div>)}
              </div>}
          </div>}
      </ModalShell>
    </div>;
}
export {
  DonorsView
};
