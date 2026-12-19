import { useState } from "react";
import { motion } from "motion/react";
import {
  BookOpen,
  CheckCircle2,
  HandHeart,
  HeartHandshake,
  HeartPulse,
  ShieldCheck,
  Users,
  Zap
} from "lucide-react";
import { AWARENESS_ARTICLES } from "../../data/managementData";
import { sanitizeText } from "../../utils/security";
import { formatIndianMobile, validateCity, validateEmail, validateIndianMobile, validateName } from "../../utils/validation";
import { AnimatedCounter } from "../AnimatedCounter";
import { DonorPledgeSection } from "../DonorPledgeSection";
import { FieldMessage } from "../FormFieldFeedback";
import { ImpactCalculator } from "../ImpactCalculator";
import { SearchableCitySelect } from "../SearchableCitySelect";
function AboutView({
  onRegisterDonor,
  onNavigate,
  pledges,
  onAddPledge,
  onOpenCertificate,
  onRegisterVolunteer
}) {
  const [selectedArticleId, setSelectedArticleId] = useState(AWARENESS_ARTICLES[0].id);
  const [volName, setVolName] = useState("");
  const [volEmail, setVolEmail] = useState("");
  const [volPhone, setVolPhone] = useState("");
  const [volCity, setVolCity] = useState("Chandigarh");
  const [volRole, setVolRole] = useState("Camp Coordinator");
  const [volAvail, setVolAvail] = useState("Weekends");
  const [volTouched, setVolTouched] = useState({});
  const [volSubmitted, setVolSubmitted] = useState(false);
  const [volSuccess, setVolSuccess] = useState(null);
  const pillars = [
    {
      icon: ShieldCheck,
      title: "Safe Donations",
      desc: "Clear guidance and trusted screening steps at every stage."
    },
    {
      icon: Zap,
      title: "Quick Support",
      desc: "Help patients locate compatible blood when every minute counts."
    },
    {
      icon: HandHeart,
      title: "Saving Lives",
      desc: "Small acts of kindness from donors create a lasting medical impact."
    },
    {
      icon: Users,
      title: "One Community",
      desc: "Voluntary donors, hospitals, and families connected by compassion."
    }
  ];
  const stats = [
    { label: "Registered Donors", target: 8920 },
    { label: "Successful Donations", target: 12450 },
    { label: "Lives Touched", target: 300 },
    { label: "Active Camps", target: 320 }
  ];
  const activeArticle = AWARENESS_ARTICLES.find((a) => a.id === selectedArticleId) ?? AWARENESS_ARTICLES[0];
  const markVolTouched = (field) => {
    setVolTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };
  const volNameError = validateName(volName);
  const volEmailError = validateEmail(volEmail);
  const volPhoneError = validateIndianMobile(volPhone, { required: false });
  const volCityError = validateCity(volCity);
  const showVolNameError = volSubmitted || volTouched.name ? volNameError : null;
  const showVolEmailError = volSubmitted || volTouched.email ? volEmailError : null;
  const showVolPhoneError = volSubmitted || volTouched.phone ? volPhoneError : null;
  const showVolCityError = volSubmitted || volTouched.city ? volCityError : null;
  const handleVolunteerSubmit = (e) => {
    e.preventDefault();
    if (!onRegisterVolunteer) return;
    setVolSubmitted(true);
    setVolTouched({ name: true, email: true, phone: true, city: true });
    if (volNameError || volEmailError || volPhoneError || volCityError) return;
    const cleanName = sanitizeText(volName, 70);
    onRegisterVolunteer({
      name: cleanName,
      email: volEmail.trim().toLowerCase(),
      phone: volPhone.trim() ? formatIndianMobile(volPhone) : "+91 98765 43210",
      city: sanitizeText(volCity, 50),
      roleInterest: volRole,
      availability: sanitizeText(volAvail, 40)
    });
    setVolName("");
    setVolEmail("");
    setVolPhone("");
    setVolTouched({});
    setVolSubmitted(false);
    setVolSuccess(`Application submitted for ${cleanName} (${volRole}). Thank you for joining!`);
  };
  return <div className="space-y-12 pb-6">
      {
    /* Hero */
  }
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-4">
        <motion.div
    initial={{ opacity: 0, y: 18 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
    className="lg:col-span-7"
  >
          <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-3">
            About BloodCare
          </p>
          <h1 className="text-[clamp(2.25rem,4.5vw,3.75rem)] font-extrabold leading-[1.06] tracking-tight text-white mb-4 max-w-xl text-balance">
            Every Drop <span className="text-[#e60000]">Tells a Story.</span>
          </h1>
          <p className="text-sm sm:text-base text-[#8b95a5] leading-relaxed max-w-xl">
            BloodCare brings donors, hospitals, and families together when every moment matters. One simple decision to donate can give someone a second chance at life.
          </p>
        </motion.div>

        <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ type: "spring", stiffness: 260, damping: 22 }}
    className="lg:col-span-5 flex justify-center"
  >
          <svg
    className="w-48 sm:w-56 animate-float-drop drop-shadow-[0_0_36px_rgba(230,0,0,0.55)]"
    viewBox="0 0 200 270"
    aria-label="BloodCare blood drop network illustration"
  >
            <defs>
              <radialGradient id="aboutDropGradient" cx="30%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#ff4747" />
                <stop offset="45%" stopColor="#cc0000" />
                <stop offset="100%" stopColor="#330000" />
              </radialGradient>
            </defs>
            <path
    d="M100 10S20 120 20 180a80 80 0 0 0 160 0C180 120 100 10 100 10Z"
    fill="url(#aboutDropGradient)"
  />
            <path
    d="M100 42 60 140 35 180 100 240 165 180 140 140Z"
    fill="none"
    stroke="rgba(255,180,180,0.75)"
    strokeDasharray="10 5"
    className="animate-dash-flow"
  />
            <g fill="#ffffff">
              <circle cx="100" cy="42" r="3.5" />
              <circle cx="60" cy="140" r="3.5" />
              <circle cx="140" cy="140" r="3.5" />
              <circle cx="35" cy="180" r="3.5" />
              <circle cx="165" cy="180" r="3.5" />
              <circle cx="100" cy="240" r="3.5" />
            </g>
          </svg>
        </motion.div>
      </section>

      {
    /* Mission Panel + 4 Pillars */
  }
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <motion.article
    initial={{ opacity: 0, x: -16 }}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ duration: 0.45 }}
    className="lg:col-span-6 rounded-2xl border border-[#1e2533] bg-gradient-to-br from-[#e60000]/15 via-[#12161f] to-[#12161f] p-8 flex flex-col justify-center"
  >
          <HeartPulse className="w-9 h-9 text-[#e60000] mb-4" aria-hidden="true" />
          <h2 className="text-2xl font-extrabold text-white mb-3">
            Care that reaches people faster.
          </h2>
          <p className="text-sm text-[#8b95a5] leading-relaxed mb-6">
            We make blood donation easier to understand, easier to access, and safer for everyone involved—from first-time donors to patients in urgent surgical care.
          </p>
          <div className="flex flex-wrap gap-3">
            <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={onRegisterDonor}
              className="btn-sheen px-5 py-2.5 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-sm font-bold cursor-pointer"
            >
              Become a Donor
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={() => onNavigate("donors")}
              className="px-5 py-2.5 rounded-lg border border-[#2a3345] hover:border-[#e60000] text-white text-sm font-semibold cursor-pointer"
            >
              View Donors
            </motion.button>
          </div>
        </motion.article>

        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {pillars.map((pillar, idx) => {
    const Icon = pillar.icon;
    return <motion.article
      key={pillar.title}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ delay: idx * 0.06, duration: 0.35 }}
      className="card-glow bg-[#12161f] hover:bg-[#181d29] border border-[#1e2533] hover:border-[#e60000]/55 rounded-2xl p-6"
    >
                <Icon className="w-6 h-6 text-[#e60000] mb-3" aria-hidden="true" />
                <h3 className="text-base font-bold text-white mb-1.5">{pillar.title}</h3>
                <p className="text-sm text-[#8b95a5] leading-relaxed">{pillar.desc}</p>
              </motion.article>;
  })}
        </div>
      </section>

      {
    /* Impact Stats */
  }
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => <motion.div
    key={stat.label}
    initial={{ opacity: 0, y: 14 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ delay: idx * 0.06, duration: 0.35 }}
    className="card-glow bg-[#12161f] border border-[#1e2533] hover:border-[#e60000]/45 rounded-2xl p-6 text-center"
  >
            <p className="text-xs font-semibold text-[#8b95a5] mb-1.5">{stat.label}</p>
            <strong className="text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
              <AnimatedCounter target={stat.target} />
            </strong>
          </motion.div>)}
      </section>

      <ImpactCalculator />

      {
    /* Awareness Articles Reader */
  }
      <section aria-label="Medical awareness articles" className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-6 sm:p-8 space-y-6">
        <div>
          <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-1">
            Medical Knowledge Hub
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">
            Donor Education &amp; Awareness Articles
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-5 space-y-2.5">
            {AWARENESS_ARTICLES.map((art) => {
    const active = art.id === activeArticle.id;
    return <button
      key={art.id}
      type="button"
      onClick={() => setSelectedArticleId(art.id)}
      className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${active ? "bg-[#e60000]/12 border-[#e60000] text-white" : "bg-[#090c12] border-[#1e2533] hover:border-[#e60000]/45 text-[#d1d5db]"}`}
    >
                  <p className="text-[11px] font-semibold text-[#ff5252] mb-1">
                    {art.category} · {art.readTime}
                  </p>
                  <h3 className="text-sm font-bold leading-snug">{art.title}</h3>
                </button>;
  })}
          </div>

          <div className="lg:col-span-7 bg-[#090c12] border border-[#1e2533] rounded-xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-[#ff5252] font-bold">
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>
                  {activeArticle.category} · {activeArticle.readTime}
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-white">{activeArticle.title}</h3>
              <p className="text-sm text-[#9ca3af] leading-relaxed">{activeArticle.summary}</p>
              <ul className="space-y-2 pt-2">
                {activeArticle.keyPoints.map((pt) => <li key={pt} className="text-xs text-[#d1d5db] flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{pt}</span>
                  </li>)}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <DonorPledgeSection
    pledges={pledges}
    onAddPledge={onAddPledge}
    onOpenCertificate={onOpenCertificate}
  />

      {
    /* Volunteer Registration */
  }
      {onRegisterVolunteer && <section aria-label="Volunteer registration" className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-2">
              <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252]">
                Campaign Support Team
              </p>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                Volunteer at Blood Drives
              </h2>
              <p className="text-xs sm:text-sm text-[#8b95a5] leading-relaxed">
                Even if you are currently in a deferral window, you can coordinate local blood drives, outreach desks, and emergency logistics.
              </p>
            </div>

            <form noValidate onSubmit={handleVolunteerSubmit} className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <input
    type="text"
    required
    value={volName}
    onChange={(e) => {
      setVolName(e.target.value);
      markVolTouched("name");
      if (volSuccess) setVolSuccess(null);
    }}
    onBlur={() => markVolTouched("name")}
    placeholder="Full Name *"
    aria-label="Volunteer Full Name"
    aria-invalid={Boolean(showVolNameError)}
    className={`w-full h-10 px-3.5 rounded-lg bg-[#06080c] border ${showVolNameError ? "border-red-500 focus:border-red-500" : volName && !volNameError ? "border-emerald-500/70 focus:border-emerald-500" : "border-[#1e2533] focus:border-[#e60000]"} text-xs text-white outline-none transition-colors`}
  />
                <FieldMessage error={showVolNameError} />
              </div>
              <div>
                <input
    type="email"
    required
    value={volEmail}
    onChange={(e) => {
      setVolEmail(e.target.value);
      markVolTouched("email");
      if (volSuccess) setVolSuccess(null);
    }}
    onBlur={() => markVolTouched("email")}
    placeholder="Email Address *"
    aria-label="Volunteer Email Address"
    aria-invalid={Boolean(showVolEmailError)}
    className={`w-full h-10 px-3.5 rounded-lg bg-[#06080c] border ${showVolEmailError ? "border-red-500 focus:border-red-500" : volEmail && !volEmailError ? "border-emerald-500/70 focus:border-emerald-500" : "border-[#1e2533] focus:border-[#e60000]"} text-xs text-white outline-none transition-colors`}
  />
                <FieldMessage error={showVolEmailError} />
              </div>
              <div>
                <input
    type="tel"
    value={volPhone}
    onChange={(e) => {
      setVolPhone(e.target.value);
      markVolTouched("phone");
      if (volSuccess) setVolSuccess(null);
    }}
    onBlur={() => markVolTouched("phone")}
    placeholder="Phone (+91 98765 43210)"
    aria-label="Volunteer Phone Number"
    aria-invalid={Boolean(showVolPhoneError)}
    className={`w-full h-10 px-3.5 rounded-lg bg-[#06080c] border ${showVolPhoneError ? "border-red-500 focus:border-red-500" : volPhone.trim() && !volPhoneError ? "border-emerald-500/70 focus:border-emerald-500" : "border-[#1e2533] focus:border-[#e60000]"} text-xs text-white outline-none transition-colors`}
  />
                <FieldMessage error={showVolPhoneError} />
              </div>
              <div>
                <SearchableCitySelect
                  id="volunteerCity"
                  value={volCity}
                  onChange={(val) => {
                    setVolCity(val);
                    markVolTouched("city");
                    if (volSuccess) setVolSuccess(null);
                  }}
                  onBlur={() => markVolTouched("city")}
                  error={showVolCityError}
                  isValid={Boolean(volCity && !volCityError)}
                  required
                  compact
                  ariaLabel="Volunteer city"
                  placeholder="Select city..."
                />
                <FieldMessage error={showVolCityError} />
              </div>
              <select
    value={volRole}
    onChange={(e) => setVolRole(e.target.value)}
    aria-label="Volunteer Role Interest"
    className="h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-xs text-white outline-none"
  >
                <option value="Camp Coordinator">Camp Coordinator</option>
                <option value="Donor Outreach">Donor Outreach</option>
                <option value="Emergency Logistics">Emergency Logistics</option>
                <option value="Medical Volunteer">Medical Volunteer</option>
              </select>
              <input
    type="text"
    value={volAvail}
    onChange={(e) => setVolAvail(e.target.value)}
    placeholder="Availability (e.g. Weekends)"
    className="h-10 px-3.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-xs text-white outline-none"
  />
              {volSuccess && (
                <div
                  role="status"
                  className="sm:col-span-2 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/35 text-xs text-emerald-400 font-medium flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{volSuccess}</span>
                </div>
              )}
              <button
    type="submit"
    className="btn-sheen sm:col-span-2 h-10 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
  >
                <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                Join as BloodCare Volunteer
              </button>
            </form>
          </div>
        </section>}

      {
    /* Bottom CTA */
  }
      <motion.section
    initial={{ opacity: 0, y: 16 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.25 }}
    transition={{ duration: 0.45 }}
    className="rounded-2xl border border-[#e60000]/35 bg-gradient-to-r from-[#e60000]/18 via-[#12161f] to-[#12161f] p-7 sm:p-9 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
  >
        <div>
          <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-1">
            Ready to Help?
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-1">
            One donation can change everything.
          </h2>
          <p className="text-sm text-[#8b95a5]">
            Join the BloodCare community and be ready when someone needs you.
          </p>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.985 }}
          onClick={onRegisterDonor}
          className="btn-sheen px-6 py-3 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
        >
          Register as a Donor
        </motion.button>
      </motion.section>
    </div>;
}
export {
  AboutView
};
