import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Ambulance,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Send
} from "lucide-react";
function ContactView({ onEmergencySOS }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [ticketConfirmation, setTicketConfirmation] = useState(null);
  const [error, setError] = useState(null);
  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("Please fill in all fields.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    const ticketId = "TIC-" + Math.floor(1e3 + Math.random() * 9e3);
    setTicketConfirmation(
      `Thanks ${name.trim()}. Support Ticket #${ticketId} generated. Our coordinator will respond shortly.`
    );
    setName("");
    setEmail("");
    setMessage("");
  };
  const infoCards = [
    {
      icon: Phone,
      title: "Emergency Phone",
      detail: "+91 98765 43210"
    },
    {
      icon: Mail,
      title: "Email Support",
      detail: "support@bloodcare.com"
    },
    {
      icon: MapPin,
      title: "Central Hub",
      detail: "Sector 16, Chandigarh, India"
    },
    {
      icon: Clock,
      title: "Support Hours",
      detail: "24/7 Dedicated Helpline"
    }
  ];
  return <div className="space-y-10 pb-6">
      <motion.section
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    className="text-center pt-4"
  >
        <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-2">
          Get In Touch
        </p>
        <h1 className="text-[clamp(2rem,4.5vw,3.5rem)] font-extrabold tracking-tight text-white mb-2">
          Contact <span className="text-[#e60000]">Us.</span>
        </h1>
        <p className="text-sm sm:text-base text-[#8b95a5] max-w-xl mx-auto leading-relaxed">
          Have a question, need urgent blood assistance, or want to organize a donation drive? Our coordination team is on standby 24/7.
        </p>
      </motion.section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {infoCards.map((card, idx) => {
    const Icon = card.icon;
    return <motion.div
      key={card.title}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.06, duration: 0.35 }}
      whileHover={{ y: -4 }}
      className="card-glow bg-[#12161f] border border-[#1e2533] hover:border-[#e60000]/55 rounded-2xl p-6"
    >
                <div className="w-11 h-11 rounded-xl bg-[#e60000]/12 border border-[#e60000]/35 flex items-center justify-center text-[#e60000] mb-4">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="text-sm font-bold text-white mb-1">{card.title}</h2>
                <p className="text-xs text-[#8b95a5] leading-relaxed">{card.detail}</p>
              </motion.div>;
  })}
        </div>

        <motion.div
    initial={{ opacity: 0, x: 18 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
    className="lg:col-span-7 bg-[#12161f] border border-[#1e2533] rounded-2xl p-6 sm:p-8"
  >
          <h2 className="text-xl font-extrabold text-white mb-1">Send us a message</h2>
          <p className="text-xs text-[#8b95a5] mb-6">
            We usually respond within a few hours.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="cName" className="block text-xs font-semibold text-[#d1d5db] mb-1.5">
                Your Name
              </label>
              <input
    id="cName"
    type="text"
    value={name}
    onChange={(e) => setName(e.target.value)}
    placeholder="Enter your full name"
    required
    className="w-full h-11 px-4 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white placeholder-[#6b7280] outline-none transition-colors"
  />
            </div>

            <div>
              <label htmlFor="cEmail" className="block text-xs font-semibold text-[#d1d5db] mb-1.5">
                Email Address
              </label>
              <input
    id="cEmail"
    type="email"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    placeholder="Enter your email"
    required
    className="w-full h-11 px-4 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white placeholder-[#6b7280] outline-none transition-colors"
  />
            </div>

            <div>
              <label htmlFor="cMessage" className="block text-xs font-semibold text-[#d1d5db] mb-1.5">
                Message
              </label>
              <textarea
    id="cMessage"
    value={message}
    onChange={(e) => setMessage(e.target.value)}
    placeholder="Describe requirement, hospital location, or camp inquiries..."
    required
    rows={4}
    className="w-full p-3.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white placeholder-[#6b7280] outline-none resize-none transition-colors"
  />
            </div>

            <motion.button
    type="submit"
    whileHover={{ scale: 1.015 }}
    whileTap={{ scale: 0.97 }}
    className="btn-sheen w-full h-12 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
  >
              <Send className="w-4 h-4" aria-hidden="true" />
              Send Message
            </motion.button>
          </form>

          <AnimatePresence>
            {error && <motion.div
    initial={{ opacity: 0, y: 6 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -4 }}
    className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/35 text-xs text-red-400 font-medium"
  >
                {error}
              </motion.div>}

            {ticketConfirmation && <motion.div
    initial={{ opacity: 0, y: 8, scale: 0.98 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0 }}
    className="mt-4 p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/35 text-xs text-emerald-400 font-medium flex items-center gap-2"
  >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{ticketConfirmation}</span>
              </motion.div>}
          </AnimatePresence>
        </motion.div>
      </section>

      <motion.button
    type="button"
    whileHover={{ scale: 1.01, y: -2 }}
    whileTap={{ scale: 0.99 }}
    onClick={onEmergencySOS}
    className="card-glow w-full text-left rounded-2xl border border-[#e60000]/35 bg-gradient-to-r from-[#e60000]/18 via-[#12161f] to-[#12161f] p-6 sm:p-7 flex items-center justify-between gap-4 hover:border-[#e60000] transition-colors cursor-pointer"
  >
        <div>
          <h2 className="text-lg font-extrabold text-white mb-1">
            Need blood urgently right now?
          </h2>
          <p className="text-xs sm:text-sm text-[#8b95a5]">
            Skip the form — open our 24/7 emergency dispatch helpline (+91 98765 43210) for immediate hospital matching.
          </p>
        </div>
        <Ambulance className="w-8 h-8 text-[#e60000] shrink-0" aria-hidden="true" />
      </motion.button>
    </div>;
}
export {
  ContactView
};
