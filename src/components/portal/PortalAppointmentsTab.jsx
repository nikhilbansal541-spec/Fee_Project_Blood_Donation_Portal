import { useState } from "react";
import { Award, CalendarCheck, CheckCircle2, Clock, RefreshCw, XCircle } from "lucide-react";
import { BLOOD_COMPONENTS, BLOOD_GROUPS } from "../../data/initialData";
const SLOTS = ["09:30 AM", "10:30 AM", "11:30 AM", "02:00 PM", "03:30 PM", "04:30 PM"];
function PortalAppointmentsTab({
  appointments,
  bloodBanks,
  user,
  canStaffManage,
  records,
  onBookAppointment,
  onUpdateStatus,
  onReschedule,
  onOpenCertificate
}) {
  const tomorrow = (() => {
    const d = /* @__PURE__ */ new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
  })();
  const [donorName, setDonorName] = useState(user?.name ?? "");
  const [bloodGroup, setBloodGroup] = useState(user?.bloodGroup ?? "O+");
  const [bankId, setBankId] = useState(bloodBanks[0]?.id ?? "BB-1");
  const [date, setDate] = useState(tomorrow);
  const [slotTime, setSlotTime] = useState(SLOTS[1]);
  const [component, setComponent] = useState("Whole Blood");
  const [rescheduleId, setRescheduleId] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState(tomorrow);
  const [rescheduleSlot, setRescheduleSlot] = useState(SLOTS[2]);
  const handleBook = (e) => {
    e.preventDefault();
    if (!donorName.trim()) return;
    onBookAppointment({
      donorName: donorName.trim(),
      donorEmail: user?.email,
      bloodGroup,
      bankId,
      date,
      slotTime,
      component
    });
    if (!user?.name) setDonorName("");
  };
  return <div className="space-y-6">
      {
    /* Book Appointment Form */
  }
      <form
    onSubmit={handleBook}
    className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-5 space-y-4"
  >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <CalendarCheck className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
            Book Donation Appointment at Verified Center
          </h3>
          <span className="text-[11px] text-[#8b95a5]">Instant confirmation &amp; reminders</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input
    type="text"
    required
    value={donorName}
    onChange={(e) => setDonorName(e.target.value)}
    placeholder="Donor Full Name"
    aria-label="Donor Full Name"
    className="h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] text-xs text-white outline-none"
  />

          <select
    value={bloodGroup}
    onChange={(e) => setBloodGroup(e.target.value)}
    aria-label="Donor Blood Group"
    className="h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] text-xs text-white outline-none"
  >
            {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>
                Blood Group {bg}
              </option>)}
          </select>

          <select
    value={bankId}
    onChange={(e) => setBankId(e.target.value)}
    aria-label="Select Blood Donation Center"
    className="h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] text-xs text-white outline-none"
  >
            {bloodBanks.map((b) => <option key={b.id} value={b.id}>
                {b.name} ({b.city})
              </option>)}
          </select>

          <input
    type="date"
    required
    value={date}
    min={(/* @__PURE__ */ new Date()).toISOString().split("T")[0]}
    onChange={(e) => setDate(e.target.value)}
    aria-label="Appointment Date"
    className="h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] text-xs text-white outline-none"
  />

          <select
    value={component}
    onChange={(e) => setComponent(e.target.value)}
    aria-label="Donation Component"
    className="h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] text-xs text-white outline-none"
  >
            {BLOOD_COMPONENTS.map((c) => <option key={c} value={c}>
                {c}
              </option>)}
          </select>

          <button
    type="submit"
    className="btn-sheen h-10 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold cursor-pointer"
  >
            Confirm Slot ({slotTime})
          </button>
        </div>

        {
    /* Interactive Available Slots */
  }
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] font-semibold text-[#8b95a5] mr-1">Available Slots:</span>
          {SLOTS.map((s) => {
    const takenCount = appointments.filter(
      (a) => a.bankId === bankId && a.date === date && a.slotTime === s && a.status !== "Cancelled"
    ).length;
    const selected = slotTime === s;
    return <button
      key={s}
      type="button"
      onClick={() => setSlotTime(s)}
      className={`px-3 py-1.5 rounded-lg text-[11px] font-mono-tabular font-bold border transition-colors cursor-pointer ${selected ? "bg-[#e60000] border-[#e60000] text-white" : "bg-[#06080c] border-[#1e2533] text-[#d1d5db] hover:border-[#e60000]/60"}`}
    >
                {s} ({Math.max(0, 4 - takenCount)} left)
              </button>;
  })}
        </div>
      </form>

      {
    /* Appointment Queue & History */
  }
      <div className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-white">
            Scheduled Appointments &amp; Check-In Desk
          </h3>
          <span className="text-xs text-[#8b95a5] tabular-nums">{appointments.length} total</span>
        </div>

        <div className="space-y-3">
          {appointments.map((apt) => {
    const matchedCert = apt.certificateId ? records.find((r) => r.certificateId === apt.certificateId) : null;
    return <div
      key={apt.id}
      className="bg-[#090c12] border border-[#1e2533] rounded-xl p-4 flex flex-col gap-3"
    >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono-tabular text-xs font-bold text-[#ff5252]">
                      {apt.id} · {apt.bloodGroup}
                    </span>
                    <h4 className="text-sm font-bold text-white">
                      {apt.donorName} — {apt.bankName}
                    </h4>
                    <p className="text-xs text-[#8b95a5] tabular-nums">
                      {apt.date} at {apt.slotTime} · {apt.component} · {apt.city}
                    </p>
                  </div>

                  <span
      className={`text-xs font-bold inline-flex items-center gap-1.5 ${apt.status === "Completed" ? "text-emerald-400" : apt.status === "Cancelled" ? "text-[#8b95a5]" : apt.status === "Checked In" ? "text-blue-400" : "text-amber-300"}`}
    >
                    {apt.status === "Completed" ? <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> : apt.status === "Cancelled" ? <XCircle className="w-4 h-4" aria-hidden="true" /> : <Clock className="w-4 h-4" aria-hidden="true" />}
                    {apt.status}
                  </span>
                </div>

                {rescheduleId === apt.id && <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#1e2533]">
                    <input
      type="date"
      value={rescheduleDate}
      onChange={(e) => setRescheduleDate(e.target.value)}
      className="h-8 px-2 rounded bg-[#12161f] border border-[#1e2533] text-xs text-white"
    />
                    <select
      value={rescheduleSlot}
      onChange={(e) => setRescheduleSlot(e.target.value)}
      className="h-8 px-2 rounded bg-[#12161f] border border-[#1e2533] text-xs text-white"
    >
                      {SLOTS.map((s) => <option key={s} value={s}>
                          {s}
                        </option>)}
                    </select>
                    <button
      type="button"
      onClick={() => {
        onReschedule(apt.id, rescheduleDate, rescheduleSlot);
        setRescheduleId(null);
      }}
      className="h-8 px-3 rounded bg-[#e60000] text-white text-xs font-bold cursor-pointer"
    >
                      Save Time
                    </button>
                  </div>}

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#1e2533] text-xs">
                  {apt.status === "Scheduled" && canStaffManage && <button
      type="button"
      onClick={() => onUpdateStatus(apt.id, "Confirmed")}
      className="px-3 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-bold cursor-pointer"
    >
                      Confirm Slot
                    </button>}

                  {(apt.status === "Scheduled" || apt.status === "Confirmed") && <>
                      <button
      type="button"
      onClick={() => onUpdateStatus(apt.id, "Checked In")}
      className="px-3 py-1 rounded bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/40 text-blue-300 font-bold cursor-pointer"
    >
                        Check In
                      </button>
                      <button
      type="button"
      onClick={() => {
        setRescheduleId((prev) => prev === apt.id ? null : apt.id);
        setRescheduleDate(apt.date);
        setRescheduleSlot(apt.slotTime);
      }}
      className="px-3 py-1 rounded bg-[#12161f] hover:bg-[#181d29] border border-[#1e2533] text-[#d1d5db] font-semibold inline-flex items-center gap-1 cursor-pointer"
    >
                        <RefreshCw className="w-3 h-3" aria-hidden="true" />
                        Reschedule
                      </button>
                      <button
      type="button"
      onClick={() => onUpdateStatus(apt.id, "Cancelled")}
      className="px-3 py-1 rounded bg-[#12161f] hover:bg-red-500/15 border border-[#1e2533] text-[#9ca3af] hover:text-red-300 font-semibold cursor-pointer"
    >
                        Cancel
                      </button>
                    </>}

                  {apt.status === "Checked In" && canStaffManage && <button
      type="button"
      onClick={() => onUpdateStatus(apt.id, "Completed")}
      className="px-3 py-1 rounded bg-[#e60000] hover:bg-[#c40000] text-white font-bold cursor-pointer"
    >
                      Verify &amp; Complete Donation
                    </button>}

                  {matchedCert && <button
      type="button"
      onClick={() => onOpenCertificate(matchedCert)}
      className="px-3 py-1 rounded bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-bold inline-flex items-center gap-1 cursor-pointer"
    >
                      <Award className="w-3.5 h-3.5" aria-hidden="true" />
                      View Certificate ({matchedCert.certificateId})
                    </button>}
                </div>
              </div>;
  })}
        </div>
      </div>
    </div>;
}
export {
  PortalAppointmentsTab
};
