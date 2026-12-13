import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CheckCircle2,
  Droplet,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogIn,
  Mail,
  MapPin,
  ShieldCheck,
  User as UserIcon,
  UserPlus,
  X
} from "lucide-react";
import { BLOOD_GROUPS } from "../../data/initialData";
import { hashPassword, sanitizeText } from "../../utils/security";
import { ModalShell } from "./ModalShell";
const ASSIGNABLE_ROLES = [
  "Blood Donor",
  "Normal User",
  "Blood Requester",
  "Blood Bank Staff",
  "Administrator"
];
function getStoredUsers() {
  const users = [];
  const seen = /* @__PURE__ */ new Set();
  const addRaw = (raw) => {
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      for (const u of list) {
        if (u && typeof u.email === "string") {
          const key = u.email.trim().toLowerCase();
          if (!seen.has(key)) {
            seen.add(key);
            users.push(u);
          }
        }
      }
    } catch {
    }
  };
  addRaw(localStorage.getItem("bloodcare_registered_users"));
  addRaw(localStorage.getItem("bloodcare_users"));
  addRaw(localStorage.getItem("users"));
  addRaw(localStorage.getItem("bloodcare_user"));
  return users;
}
function saveStoredUsers(users) {
  try {
    localStorage.setItem("bloodcare_registered_users", JSON.stringify(users));
    localStorage.setItem("bloodcare_users", JSON.stringify(users));
    localStorage.setItem("users", JSON.stringify(users));
  } catch {
  }
}
function LoginSignupModal({
  isOpen,
  onClose,
  onLoginSuccess,
  onAuditLog
}) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [city, setCity] = useState("");
  const [role, setRole] = useState("Blood Donor");
  const [consentDiscoverable, setConsentDiscoverable] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [infoMsg, setInfoMsg] = useState(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [resetCodeSent, setResetCodeSent] = useState(null);
  const [enteredCode, setEnteredCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError(null);
    setInfoMsg(null);
    setResetCodeSent(null);
    setEnteredCode("");
    setNewPassword("");
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);
    if (failedAttempts >= 5 && mode === "login") {
      setError("Too many failed attempts. Please wait a moment or use Forgot Password.");
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    const storedUsers = getStoredUsers();
    if (mode === "forgot") {
      if (!normalizedEmail) {
        setError("Enter your registered email address.");
        return;
      }
      const targetUser = storedUsers.find(
        (u) => u.email.trim().toLowerCase() === normalizedEmail
      );
      if (!targetUser) {
        setError("No registered account found with that email.");
        return;
      }
      if (!resetCodeSent) {
        const code = String(Math.floor(1e5 + Math.random() * 9e5));
        setResetCodeSent(code);
        setInfoMsg(
          `In-app verification code generated: ${code} (SMTP email server not configured in browser demo).`
        );
        return;
      }
      if (enteredCode.trim() !== resetCodeSent) {
        setError("Invalid verification code. Please check the 6-digit code.");
        return;
      }
      if (newPassword.length < 6) {
        setError("New password must be at least 6 characters.");
        return;
      }
      const nextHash = await hashPassword(newPassword);
      const updated = storedUsers.map(
        (u) => u.email.trim().toLowerCase() === normalizedEmail ? { ...u, passwordHash: nextHash, password: "", emailVerified: true } : u
      );
      saveStoredUsers(updated);
      onAuditLog?.(targetUser.name, targetUser.role, "Reset Password", targetUser.email);
      setFailedAttempts(0);
      setMode("login");
      setPassword("");
      setResetCodeSent(null);
      setInfoMsg("Password reset successfully. You can now sign in with your new password.");
      return;
    }
    if (!normalizedEmail || !password) {
      setError("Please fill in all required fields.");
      return;
    }
    if (mode === "login") {
      const matchedUser = storedUsers.find(
        (u) => u.email.trim().toLowerCase() === normalizedEmail
      );
      if (!matchedUser) {
        setFailedAttempts((c) => c + 1);
        setError("Account not found. Switch to Create Account to register.");
        return;
      }
      const enteredHash = await hashPassword(password);
      const validHashed = matchedUser.passwordHash && matchedUser.passwordHash === enteredHash;
      const validLegacy = Boolean(matchedUser.password) && matchedUser.password === password;
      if ((matchedUser.passwordHash || matchedUser.password) && !validHashed && !validLegacy) {
        setFailedAttempts((c) => c + 1);
        setError("Incorrect password. Please check your password or reset it.");
        return;
      }
      const upgradedUser = {
        ...matchedUser,
        passwordHash: matchedUser.passwordHash || enteredHash,
        password: "",
        emailVerified: matchedUser.emailVerified ?? true,
        consentDiscoverable: matchedUser.consentDiscoverable ?? true,
        consentShareContact: matchedUser.consentShareContact ?? true
      };
      const syncedUsers = storedUsers.map(
        (u) => u.email.trim().toLowerCase() === normalizedEmail ? upgradedUser : u
      );
      saveStoredUsers(syncedUsers);
      localStorage.setItem("bloodcare_user", JSON.stringify(upgradedUser));
      setFailedAttempts(0);
      onAuditLog?.(upgradedUser.name, upgradedUser.role, "Signed In", upgradedUser.email);
      onLoginSuccess(upgradedUser);
      setPassword("");
      onClose();
      return;
    }
    if (!name.trim() || !city.trim()) {
      setError("Please provide your full name and city.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    const existing = storedUsers.find(
      (u) => u.email.trim().toLowerCase() === normalizedEmail
    );
    if (existing) {
      setError("An account already exists with this email. Please log in instead.");
      return;
    }
    const hashed = await hashPassword(password);
    const newUser = {
      id: "USR-" + Math.floor(1e3 + Math.random() * 9e3),
      name: sanitizeText(name, 80),
      email: normalizedEmail,
      passwordHash: hashed,
      bloodGroup,
      city: sanitizeText(city, 60),
      role,
      emailVerified: true,
      consentDiscoverable,
      consentShareContact: consentDiscoverable,
      notificationPrefs: {
        emergencyRequests: true,
        appointmentReminders: true,
        inventoryAlerts: true,
        requestUpdates: true
      },
      createdAt: (/* @__PURE__ */ new Date()).toISOString().split("T")[0]
    };
    const updatedList = [...storedUsers, newUser];
    saveStoredUsers(updatedList);
    localStorage.setItem("bloodcare_user", JSON.stringify(newUser));
    onAuditLog?.(newUser.name, newUser.role, "Registered Account", `${newUser.email} (${newUser.role})`);
    onLoginSuccess(newUser);
    setName("");
    setPassword("");
    setCity("");
    onClose();
  };
  return <ModalShell
    isOpen={isOpen}
    onClose={onClose}
    ariaLabel={mode === "login" ? "Login to BloodCare" : mode === "signup" ? "Create BloodCare Account" : "Reset Password"}
    maxWidthClass="max-w-md"
  >
      <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#1e2533]">
        <div className="flex items-center gap-2.5">
          {mode === "login" ? <LogIn className="w-5 h-5 text-[#e60000]" aria-hidden="true" /> : mode === "signup" ? <UserPlus className="w-5 h-5 text-[#e60000]" aria-hidden="true" /> : <KeyRound className="w-5 h-5 text-[#e60000]" aria-hidden="true" />}
          <h2 className="text-lg font-extrabold">
            {mode === "login" ? "Welcome Back" : mode === "signup" ? "Join BloodCare" : "Reset Password"}
          </h2>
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

      {
    /* Mode Switch */
  }
      <div className="grid grid-cols-3 gap-1 p-1 bg-[#06080c] border border-[#1e2533] rounded-xl mb-5">
        {[
    { id: "login", label: "Login" },
    { id: "signup", label: "Register" },
    { id: "forgot", label: "Reset Key" }
  ].map((tab) => {
    const isActive = mode === tab.id;
    return <button
      key={tab.id}
      type="button"
      onClick={() => switchMode(tab.id)}
      className={`relative py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${isActive ? "text-white" : "text-[#8b95a5] hover:text-white"}`}
    >
              {isActive && <motion.span
      layoutId="authModeTab"
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="absolute inset-0 rounded-lg bg-[#e60000]"
    />}
              <span className="relative z-10">{tab.label}</span>
            </button>;
  })}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <AnimatePresence initial={false}>
          {mode === "signup" && <motion.div
    key="signup-name"
    initial={{ opacity: 0, height: 0 }}
    animate={{ opacity: 1, height: "auto" }}
    exit={{ opacity: 0, height: 0 }}
    transition={{ duration: 0.2 }}
    className="overflow-hidden"
  >
              <label htmlFor="authName" className="block text-xs font-semibold text-[#d1d5db] mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-[#8b95a5] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
    id="authName"
    type="text"
    required
    value={name}
    onChange={(e) => setName(e.target.value)}
    placeholder="Enter your full name"
    className="w-full h-11 pl-10 pr-4 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  />
              </div>
            </motion.div>}
        </AnimatePresence>

        <div>
          <label htmlFor="authEmail" className="block text-xs font-semibold text-[#d1d5db] mb-1.5">
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#8b95a5] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
    id="authEmail"
    type="email"
    required
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    placeholder="Enter your email"
    className="w-full h-11 pl-10 pr-4 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  />
          </div>
        </div>

        <AnimatePresence initial={false}>
          {mode === "signup" && <motion.div
    key="signup-extra"
    initial={{ opacity: 0, height: 0 }}
    animate={{ opacity: 1, height: "auto" }}
    exit={{ opacity: 0, height: 0 }}
    transition={{ duration: 0.2 }}
    className="overflow-hidden space-y-3"
  >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="authBlood" className="block text-xs font-semibold text-[#d1d5db] mb-1.5">
                    Blood Group
                  </label>
                  <div className="relative">
                    <Droplet className="w-4 h-4 text-[#8b95a5] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <select
    id="authBlood"
    value={bloodGroup}
    onChange={(e) => setBloodGroup(e.target.value)}
    className="w-full h-11 pl-10 pr-3 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  >
                      {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>
                          {bg}
                        </option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="authCity" className="block text-xs font-semibold text-[#d1d5db] mb-1.5">
                    City
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-[#8b95a5] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <input
    id="authCity"
    type="text"
    required
    value={city}
    onChange={(e) => setCity(e.target.value)}
    placeholder="Chandigarh"
    className="w-full h-11 pl-10 pr-3 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="authRole" className="block text-xs font-semibold text-[#d1d5db] mb-1.5">
                  Account Role
                </label>
                <div className="relative">
                  <ShieldCheck className="w-4 h-4 text-[#8b95a5] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <select
    id="authRole"
    value={role}
    onChange={(e) => setRole(e.target.value)}
    className="w-full h-11 pl-10 pr-3 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  >
                    {ASSIGNABLE_ROLES.map((r) => <option key={r} value={r}>
                        {r}
                      </option>)}
                  </select>
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#9ca3af] cursor-pointer select-none pt-1">
                <input
    type="checkbox"
    checked={consentDiscoverable}
    onChange={(e) => setConsentDiscoverable(e.target.checked)}
    className="w-4 h-4 accent-[#e60000] mt-0.5 shrink-0"
  />
                <span>
                  Allow hospitals &amp; verified patients to discover my city &amp; blood group (personal phone remains private unless approved).
                </span>
              </label>
            </motion.div>}
        </AnimatePresence>

        {mode !== "forgot" ? <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="authPassword" className="block text-xs font-semibold text-[#d1d5db]">
                Password
              </label>
              {mode === "login" && <button
    type="button"
    onClick={() => switchMode("forgot")}
    className="text-[11px] font-semibold text-[#ff5252] hover:underline cursor-pointer"
  >
                  Forgot password?
                </button>}
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8b95a5] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
    id="authPassword"
    type={showPassword ? "text" : "password"}
    required
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    placeholder={mode === "login" ? "Enter your password" : "Create password (min 6 chars)"}
    className="w-full h-11 pl-10 pr-11 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  />
              <button
    type="button"
    aria-label={showPassword ? "Hide password" : "Show password"}
    onClick={() => setShowPassword((prev) => !prev)}
    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8b95a5] hover:text-white cursor-pointer"
  >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div> : resetCodeSent && <div className="space-y-3">
              <div>
                <label htmlFor="resetCode" className="block text-xs font-semibold text-[#d1d5db] mb-1.5">
                  6-Digit Verification Code
                </label>
                <input
    id="resetCode"
    type="text"
    required
    value={enteredCode}
    onChange={(e) => setEnteredCode(e.target.value)}
    placeholder="Enter 6-digit code"
    className="w-full h-11 px-3.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] font-mono-tabular text-sm text-white outline-none"
  />
              </div>
              <div>
                <label htmlFor="newPass" className="block text-xs font-semibold text-[#d1d5db] mb-1.5">
                  New Password
                </label>
                <input
    id="newPass"
    type="password"
    required
    value={newPassword}
    onChange={(e) => setNewPassword(e.target.value)}
    placeholder="At least 6 characters"
    className="w-full h-11 px-3.5 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-sm text-white outline-none"
  />
              </div>
            </div>}

        <AnimatePresence>
          {infoMsg && <motion.div
    initial={{ opacity: 0, y: 4 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0 }}
    className="p-3 rounded-lg bg-emerald-500/12 border border-emerald-500/40 text-xs text-emerald-300 flex items-start gap-2"
  >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{infoMsg}</span>
            </motion.div>}
          {error && <motion.div
    initial={{ opacity: 0, y: 4 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0 }}
    className="p-3 rounded-lg bg-red-500/12 border border-red-500/40 text-xs text-red-400"
  >
              {error}
            </motion.div>}
        </AnimatePresence>

        <motion.button
    type="submit"
    whileHover={{ scale: 1.015 }}
    whileTap={{ scale: 0.97 }}
    className="btn-sheen w-full h-11 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-sm font-bold transition-colors cursor-pointer"
  >
          {mode === "login" ? "Login Securely" : mode === "signup" ? "Create Verified Account" : resetCodeSent ? "Verify Code & Update Password" : "Generate Reset Verification Code"}
        </motion.button>
      </form>
    </ModalShell>;
}
export {
  LoginSignupModal,
  getStoredUsers,
  saveStoredUsers
};
