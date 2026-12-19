import { useEffect, useState } from "react";
import { Bell, CheckCheck, ShieldCheck, Upload, User as UserIcon } from "lucide-react";
import { BLOOD_GROUPS } from "../../data/initialData";
import { sanitizeText } from "../../utils/security";
import { formatIndianMobile, validateCity, validateIndianMobile, validateName } from "../../utils/validation";
import { FieldMessage } from "../FormFieldFeedback";
import { SearchableCitySelect } from "../SearchableCitySelect";
const DEFAULT_PREFS = {
  emergencyRequests: true,
  appointmentReminders: true,
  inventoryAlerts: true,
  requestUpdates: true
};
function PortalProfileTab({
  user,
  notifications,
  onOpenLogin,
  onUpdateProfile,
  onMarkNotificationRead,
  onMarkAllNotificationsRead
}) {
  const [name, setName] = useState(user?.name ?? "");
  const [city, setCity] = useState(user?.city ?? "");
  const [area, setArea] = useState(user?.area ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [bloodGroup, setBloodGroup] = useState(user?.bloodGroup ?? "O+");
  const [consentDiscoverable, setConsentDiscoverable] = useState(user?.consentDiscoverable !== false);
  const [consentShareContact, setConsentShareContact] = useState(user?.consentShareContact !== false);
  const [prefs, setPrefs] = useState(user?.notificationPrefs ?? DEFAULT_PREFS);
  const [uploadError, setUploadError] = useState(null);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  useEffect(() => {
    setName(user?.name ?? "");
    setCity(user?.city ?? "");
    setArea(user?.area ?? "");
    setPhone(user?.phone ?? "");
    setBloodGroup(user?.bloodGroup ?? "O+");
    setConsentDiscoverable(user?.consentDiscoverable !== false);
    setConsentShareContact(user?.consentShareContact !== false);
    setPrefs(user?.notificationPrefs ?? DEFAULT_PREFS);
    setTouched({});
    setSubmitted(false);
  }, [user]);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const markTouched = (field) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };
  const nameError = validateName(name);
  const cityError = validateCity(city);
  const phoneError = validateIndianMobile(phone, { required: false });
  const showNameError = submitted || touched.name ? nameError : null;
  const showCityError = submitted || touched.city ? cityError : null;
  const showPhoneError = submitted || touched.phone ? phoneError : null;
  const handlePhotoUpload = (e) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setUploadError("Please upload a PNG, JPG, or WEBP image.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setUploadError("Image must be 2 MB or smaller.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onUpdateProfile({ profilePhotoDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };
  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!user) return;
    setSubmitted(true);
    setTouched({ name: true, city: true, phone: true });
    if (nameError || cityError || phoneError) return;
    onUpdateProfile({
      name: sanitizeText(name, 80),
      city: sanitizeText(city, 60),
      area: area.trim() ? sanitizeText(area, 60) : void 0,
      phone: phone.trim() ? formatIndianMobile(phone) : void 0,
      bloodGroup,
      consentDiscoverable,
      consentShareContact,
      notificationPrefs: prefs
    });
  };
  return <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {
    /* Notifications Center */
  }
      <div className="lg:col-span-6 bg-[#12161f] border border-[#1e2533] rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#1e2533]">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
            In-App Notifications ({unreadCount} unread)
          </h3>
          {unreadCount > 0 && <button
    type="button"
    onClick={onMarkAllNotificationsRead}
    className="text-xs font-bold text-[#ff5252] hover:underline inline-flex items-center gap-1 cursor-pointer"
  >
              <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Mark All Read
            </button>}
        </div>

        <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
          {notifications.map((n) => <div
    key={n.id}
    onClick={() => !n.read && onMarkNotificationRead(n.id)}
    className={`rounded-xl border p-3.5 transition-colors cursor-pointer ${n.read ? "bg-[#090c12] border-[#1e2533] opacity-75" : "bg-[#181d29] border-[#e60000]/45"}`}
  >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-bold text-white">{n.title}</span>
                <span className="text-[11px] text-[#8b95a5] shrink-0">{n.timestamp}</span>
              </div>
              <p className="text-xs text-[#9ca3af] leading-relaxed">{n.message}</p>
            </div>)}
        </div>

        <div className="pt-3 border-t border-[#1e2533] space-y-2">
          <p className="text-xs font-bold text-white">Notification Preferences</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#d1d5db]">
            {[
    ["emergencyRequests", "Emergency Blood Requests"],
    ["appointmentReminders", "Appointment Reminders"],
    ["inventoryAlerts", "Stock & Expiry Alerts"],
    ["requestUpdates", "Request Status Updates"]
  ].map(([key, label]) => <label key={key} className="flex items-center gap-2 cursor-pointer">
                <input
    type="checkbox"
    checked={prefs[key]}
    onChange={(e) => {
      const next = { ...prefs, [key]: e.target.checked };
      setPrefs(next);
      if (user) onUpdateProfile({ notificationPrefs: next });
    }}
    className="w-3.5 h-3.5 accent-[#e60000]"
  />
                <span>{label}</span>
              </label>)}
          </div>
          <p className="text-[11px] text-[#8b95a5]">
            In-app alerts are live. External SMS/Email relays activate only when SMTP/SMS provider keys are configured on a server.
          </p>
        </div>
      </div>

      {
    /* User Profile & Privacy Controls */
  }
      <div className="lg:col-span-6 bg-[#12161f] border border-[#1e2533] rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#1e2533]">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
            Account Profile &amp; Privacy Controls
          </h3>
          {user && <span className="text-xs font-semibold text-emerald-400 inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              {user.role}
            </span>}
        </div>

        {!user ? <div className="text-center py-8 space-y-3">
            <p className="text-sm font-bold text-white">Sign in to manage your personal profile</p>
            <p className="text-xs text-[#8b95a5]">
              Upload a profile photo, configure privacy consent, and manage role permissions.
            </p>
            <button
    type="button"
    onClick={onOpenLogin}
    className="btn-sheen h-10 px-5 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold cursor-pointer"
  >
              Login / Create Account
            </button>
          </div> : <form noValidate onSubmit={handleSaveProfile} className="space-y-4">
            <div className="flex items-center gap-4">
              {user.profilePhotoDataUrl ? <img
    src={user.profilePhotoDataUrl}
    alt={user.name}
    className="w-16 h-16 rounded-2xl object-cover border border-[#e60000]/50"
  /> : <div className="w-16 h-16 rounded-2xl bg-[#090c12] border border-[#1e2533] flex items-center justify-center text-xl font-extrabold text-[#ff5252]">
                  {user.name.slice(0, 1).toUpperCase()}
                </div>}

              <div>
                <label className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#090c12] hover:bg-[#181d29] border border-[#1e2533] text-xs font-bold text-white cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                  Upload Profile Photo
                  <input
    type="file"
    accept="image/png,image/jpeg,image/webp"
    onChange={handlePhotoUpload}
    className="sr-only"
  />
                </label>
                <p className="text-[11px] text-[#8b95a5] mt-1">
                  PNG, JPG, or WEBP (max 2 MB) · Email verified: {user.emailVerified ? "Yes" : "Pending"}
                </p>
                {uploadError && <p className="text-[11px] text-red-400 mt-1">{uploadError}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="profileName" className="block text-xs font-semibold text-[#9ca3af] mb-1">
                  Full Name <span className="text-[#ff5252]">*</span>
                </label>
                <input
    id="profileName"
    type="text"
    value={name}
    onChange={(e) => {
      setName(e.target.value);
      markTouched("name");
    }}
    onBlur={() => markTouched("name")}
    aria-invalid={Boolean(showNameError)}
    className={`w-full h-10 px-3 rounded-lg bg-[#06080c] border ${showNameError ? "border-red-500 focus:border-red-500" : name && !nameError ? "border-emerald-500/70 focus:border-emerald-500" : "border-[#1e2533] focus:border-[#e60000]"} text-xs text-white outline-none transition-colors`}
  />
                <FieldMessage error={showNameError} />
              </div>
              <div>
                <label htmlFor="profileGroup" className="block text-xs font-semibold text-[#9ca3af] mb-1">Blood Group</label>
                <select
    id="profileGroup"
    value={bloodGroup}
    onChange={(e) => setBloodGroup(e.target.value)}
    className="w-full h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-xs text-white outline-none"
  >
                  {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>
                      {bg}
                    </option>)}
                </select>
              </div>
              <div>
                <label htmlFor="profileCity" className="block text-xs font-semibold text-[#9ca3af] mb-1">
                  City <span className="text-[#ff5252]">*</span>
                </label>
                <SearchableCitySelect
                  id="profileCity"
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
                  ariaLabel="Profile city"
                  placeholder="Select city..."
                />
                <FieldMessage error={showCityError} />
              </div>
              <div>
                <label htmlFor="profileArea" className="block text-xs font-semibold text-[#9ca3af] mb-1">Area / Sector</label>
                <input
    id="profileArea"
    type="text"
    value={area}
    onChange={(e) => setArea(e.target.value)}
    placeholder="Sector 16"
    className="w-full h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-xs text-white outline-none"
  />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="profilePhone" className="block text-xs font-semibold text-[#9ca3af] mb-1">
                  Phone Number (Indian 10-digit)
                </label>
                <input
    id="profilePhone"
    type="tel"
    value={phone}
    onChange={(e) => {
      setPhone(e.target.value);
      markTouched("phone");
    }}
    onBlur={() => markTouched("phone")}
    placeholder="+91 98765 43210"
    aria-invalid={Boolean(showPhoneError)}
    className={`w-full h-10 px-3 rounded-lg bg-[#06080c] border ${showPhoneError ? "border-red-500 focus:border-red-500" : phone.trim() && !phoneError ? "border-emerald-500/70 focus:border-emerald-500" : "border-[#1e2533] focus:border-[#e60000]"} text-xs text-white outline-none transition-colors`}
  />
                <FieldMessage error={showPhoneError} />
              </div>
            </div>

            <div className="space-y-2 pt-1 text-xs text-[#d1d5db]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
    type="checkbox"
    checked={consentDiscoverable}
    onChange={(e) => setConsentDiscoverable(e.target.checked)}
    className="w-4 h-4 accent-[#e60000]"
  />
                <span>Consent to appear in regional donor discovery</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
    type="checkbox"
    checked={consentShareContact}
    onChange={(e) => setConsentShareContact(e.target.checked)}
    className="w-4 h-4 accent-[#e60000]"
  />
                <span>Allow direct phone/WhatsApp links on donor contact requests</span>
              </label>
            </div>

            <button
    type="submit"
    className="btn-sheen w-full h-10 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold cursor-pointer"
  >
              Save Profile &amp; Privacy Settings
            </button>
          </form>}
      </div>
    </div>;
}
export {
  PortalProfileTab
};
