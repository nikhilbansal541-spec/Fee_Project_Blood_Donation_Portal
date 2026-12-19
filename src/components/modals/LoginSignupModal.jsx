import { useEffect, useState } from "react";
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
  Phone,
  ShieldCheck,
  User as UserIcon,
  UserPlus,
  X
} from "lucide-react";
import { BLOOD_GROUPS } from "../../data/initialData";
import { hashPassword, sanitizeText } from "../../utils/security";
import {
  formatIndianMobile,
  getPasswordStrength,
  validateBloodGroup,
  validateCity,
  validateConfirmPassword,
  validateEmail,
  validateIndianMobile,
  validateName,
  validatePassword
} from "../../utils/validation";
import { FieldMessage, PasswordStrengthMeter } from "../FormFieldFeedback";
import { SearchableCitySelect } from "../SearchableCitySelect";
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
  const seen = new Set();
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
      // Ignore malformed JSON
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
    // Ignore storage quota errors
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
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [city, setCity] = useState("");
  const [role, setRole] = useState("Blood Donor");
  const [consentDiscoverable, setConsentDiscoverable] = useState(true);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [error, setError] = useState(null);
  const [infoMsg, setInfoMsg] = useState(null);
  const [failedAttempts, setFailedAttempts] = useState(0);

  const [resetCodeSent, setResetCodeSent] = useState(null);
  const [enteredCode, setEnteredCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  useEffect(() => {
    if (!isOpen) {
      setIsSubmitting(false);
    }
  }, [isOpen]);

  const markTouched = (field) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const resetFormFeedback = () => {
    setTouched({});
    setSubmitAttempted(false);
    setError(null);
    setInfoMsg(null);
    setIsSubmitting(false);
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    resetFormFeedback();
    setResetCodeSent(null);
    setEnteredCode("");
    setNewPassword("");
    setConfirmNewPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
    setShowNewPassword(false);
  };

  // Real-time field validations
  const nameError = mode === "signup" ? validateName(name) : null;
  const emailError = validateEmail(email);
  const phoneError = mode === "signup" ? validateIndianMobile(phone) : null;
  const bloodError = mode === "signup" ? validateBloodGroup(bloodGroup) : null;
  const cityError = mode === "signup" ? validateCity(city) : null;
  const passwordError =
    mode === "signup"
      ? validatePassword(password, { requireStrength: true })
      : mode === "login"
        ? validatePassword(password, { requireStrength: false })
        : null;
  const confirmPasswordError =
    mode === "signup" ? validateConfirmPassword(password, confirmPassword) : null;

  const newPasswordError =
    mode === "forgot" && resetCodeSent
      ? validatePassword(newPassword, { requireStrength: true })
      : null;
  const confirmNewPasswordError =
    mode === "forgot" && resetCodeSent
      ? validateConfirmPassword(newPassword, confirmNewPassword)
      : null;
  const resetCodeError =
    mode === "forgot" && resetCodeSent
      ? !enteredCode.trim()
        ? "Enter the 6-digit verification code."
        : !/^\d{6}$/.test(enteredCode.trim())
          ? "Verification code must be 6 digits."
          : null
      : null;

  const showError = (field, err) =>
    Boolean((submitAttempted || touched[field]) && err);
  const showValid = (field, val, err) =>
    Boolean((submitAttempted || touched[field] || String(val ?? "").trim().length > 0) && !err && String(val ?? "").trim().length > 0);

  const passwordStrength = getPasswordStrength(
    mode === "forgot" ? newPassword : password
  );

  const inputBorderClass = (field, val, err) => {
    if (showError(field, err)) {
      return "border-red-500 focus:border-red-500";
    }
    if (showValid(field, val, err)) {
      return "border-emerald-500/70 focus:border-emerald-500";
    }
    return "border-[#1e2533] focus:border-[#e60000]";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitAttempted(true);
    setError(null);
    setInfoMsg(null);

    if (failedAttempts >= 5 && mode === "login") {
      setError("Too many failed attempts. Please wait a moment or use Forgot Password.");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const storedUsers = getStoredUsers();

    if (mode === "forgot") {
      if (emailError) {
        setError("Please enter a valid registered email address.");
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
        setSubmitAttempted(false);
        setInfoMsg(
          `In-app verification code generated: ${code} (SMTP email server not configured in browser demo).`
        );
        return;
      }
      if (resetCodeError || newPasswordError || confirmNewPasswordError) {
        setError("Please fix the highlighted fields before resetting your password.");
        return;
      }
      if (enteredCode.trim() !== resetCodeSent) {
        setError("Invalid verification code. Please check the 6-digit code.");
        return;
      }

      setIsSubmitting(true);
      try {
        const nextHash = await hashPassword(newPassword);
        const updated = storedUsers.map((u) =>
          u.email.trim().toLowerCase() === normalizedEmail
            ? { ...u, passwordHash: nextHash, password: "", emailVerified: true }
            : u
        );
        saveStoredUsers(updated);
        onAuditLog?.(targetUser.name, targetUser.role, "Reset Password", targetUser.email);
        setFailedAttempts(0);
        setMode("login");
        setPassword("");
        setConfirmPassword("");
        setResetCodeSent(null);
        setEnteredCode("");
        setNewPassword("");
        setConfirmNewPassword("");
        setTouched({});
        setSubmitAttempted(false);
        setInfoMsg("Password reset successfully! You can now sign in with your new password.");
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (mode === "login") {
      if (emailError || passwordError) {
        setError("Please resolve the validation errors before signing in.");
        return;
      }

      setIsSubmitting(true);
      try {
        const matchedUser = storedUsers.find(
          (u) => u.email.trim().toLowerCase() === normalizedEmail
        );
        if (!matchedUser) {
          setFailedAttempts((c) => c + 1);
          setError("Account not found. Switch to Register to create a new account.");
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
        const syncedUsers = storedUsers.map((u) =>
          u.email.trim().toLowerCase() === normalizedEmail ? upgradedUser : u
        );
        saveStoredUsers(syncedUsers);
        localStorage.setItem("bloodcare_user", JSON.stringify(upgradedUser));
        setFailedAttempts(0);
        onAuditLog?.(upgradedUser.name, upgradedUser.role, "Signed In", upgradedUser.email);
        setInfoMsg(`Login successful! Welcome back, ${upgradedUser.name}.`);
        onLoginSuccess(upgradedUser);
        setPassword("");
        setTouched({});
        setSubmitAttempted(false);
        window.setTimeout(() => {
          setIsSubmitting(false);
          onClose();
        }, 450);
      } catch {
        setIsSubmitting(false);
        setError("Unable to verify credentials right now. Please try again.");
      }
      return;
    }

    // Registration validation gate
    if (
      nameError ||
      emailError ||
      phoneError ||
      bloodError ||
      cityError ||
      passwordError ||
      confirmPasswordError
    ) {
      setError("Please complete all required fields accurately before creating your account.");
      return;
    }

    const existing = storedUsers.find(
      (u) => u.email.trim().toLowerCase() === normalizedEmail
    );
    if (existing) {
      setError("An account already exists with this email. Please log in instead.");
      return;
    }

    setIsSubmitting(true);
    try {
      const hashed = await hashPassword(password);
      const formattedPhone = formatIndianMobile(phone);
      const newUser = {
        id: "USR-" + Math.floor(1e3 + Math.random() * 9e3),
        name: sanitizeText(name, 80),
        email: normalizedEmail,
        phone: formattedPhone,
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
        createdAt: new Date().toISOString().split("T")[0]
      };
      const updatedList = [...storedUsers, newUser];
      saveStoredUsers(updatedList);
      localStorage.setItem("bloodcare_user", JSON.stringify(newUser));
      onAuditLog?.(newUser.name, newUser.role, "Registered Account", `${newUser.email} (${newUser.role})`);
      setInfoMsg(`Account created successfully! Welcome to BloodCare, ${newUser.name}.`);
      onLoginSuccess(newUser);
      setName("");
      setPhone("");
      setPassword("");
      setConfirmPassword("");
      setBloodGroup("");
      setCity("");
      setTouched({});
      setSubmitAttempted(false);
      window.setTimeout(() => {
        setIsSubmitting(false);
        onClose();
      }, 500);
    } catch {
      setIsSubmitting(false);
      setError("Unable to create account right now. Please try again.");
    }
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel={
        mode === "login"
          ? "Login to BloodCare"
          : mode === "signup"
            ? "Create BloodCare Account"
            : "Reset Password"
      }
      maxWidthClass="max-w-md"
    >
      <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#1e2533]">
        <div className="flex items-center gap-2.5">
          {mode === "login" ? (
            <LogIn className="w-5 h-5 text-[#e60000]" aria-hidden="true" />
          ) : mode === "signup" ? (
            <UserPlus className="w-5 h-5 text-[#e60000]" aria-hidden="true" />
          ) : (
            <KeyRound className="w-5 h-5 text-[#e60000]" aria-hidden="true" />
          )}
          <h2 className="text-lg font-extrabold">
            {mode === "login"
              ? "Welcome Back"
              : mode === "signup"
                ? "Join BloodCare"
                : "Reset Password"}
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

      {/* Mode Switch */}
      <div className="grid grid-cols-3 gap-1 p-1 bg-[#06080c] border border-[#1e2533] rounded-xl mb-5">
        {[
          { id: "login", label: "Login" },
          { id: "signup", label: "Register" },
          { id: "forgot", label: "Reset Key" }
        ].map((tab) => {
          const isActive = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchMode(tab.id)}
              className={`relative py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                isActive ? "text-white" : "text-[#8b95a5] hover:text-white"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="authModeTab"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-lg bg-[#e60000]"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <AnimatePresence initial={false}>
          {mode === "signup" && (
            <motion.div
              key="signup-name"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <label htmlFor="authName" className="block text-xs font-semibold text-[#d1d5db] mb-1.5">
                Full Name <span className="text-[#ff5252]">*</span>
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-[#8b95a5] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="authName"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    markTouched("name");
                    if (error) setError(null);
                  }}
                  onBlur={() => markTouched("name")}
                  aria-invalid={showError("name", nameError)}
                  aria-describedby={showError("name", nameError) ? "authName-error" : undefined}
                  placeholder="Enter your full name"
                  className={`w-full h-11 pl-10 pr-9 rounded-lg bg-[#06080c] border text-sm text-white outline-none ${inputBorderClass("name", name, nameError)}`}
                />
                {showValid("name", name, nameError) && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                )}
              </div>
              {showError("name", nameError) && (
                <FieldMessage id="authName-error" error={nameError} />
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div>
          <label htmlFor="authEmail" className="block text-xs font-semibold text-[#d1d5db] mb-1.5">
            Email Address <span className="text-[#ff5252]">*</span>
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#8b95a5] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              id="authEmail"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                markTouched("email");
                if (error) setError(null);
              }}
              onBlur={() => markTouched("email")}
              aria-invalid={showError("email", emailError)}
              aria-describedby={showError("email", emailError) ? "authEmail-error" : undefined}
              placeholder="Enter your email"
              className={`w-full h-11 pl-10 pr-9 rounded-lg bg-[#06080c] border text-sm text-white outline-none ${inputBorderClass("email", email, emailError)}`}
            />
            {showValid("email", email, emailError) && (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            )}
          </div>
          {showError("email", emailError) && (
            <FieldMessage id="authEmail-error" error={emailError} />
          )}
        </div>

        <AnimatePresence initial={false}>
          {mode === "signup" && (
            <motion.div
              key="signup-extra"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden space-y-3.5"
            >
              <div>
                <label htmlFor="authPhone" className="block text-xs font-semibold text-[#d1d5db] mb-1.5">
                  Mobile Number (India) <span className="text-[#ff5252]">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#8b95a5] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    id="authPhone"
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      markTouched("phone");
                      if (error) setError(null);
                    }}
                    onBlur={() => markTouched("phone")}
                    aria-invalid={showError("phone", phoneError)}
                    aria-describedby={showError("phone", phoneError) ? "authPhone-error" : undefined}
                    placeholder="e.g. 9876543210 or +91 98765 43210"
                    className={`w-full h-11 pl-10 pr-9 rounded-lg bg-[#06080c] border text-sm text-white outline-none ${inputBorderClass("phone", phone, phoneError)}`}
                  />
                  {showValid("phone", phone, phoneError) && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  )}
                </div>
                {showError("phone", phoneError) && (
                  <FieldMessage id="authPhone-error" error={phoneError} />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="authBlood" className="block text-xs font-semibold text-[#d1d5db] mb-1.5">
                    Blood Group <span className="text-[#ff5252]">*</span>
                  </label>
                  <div className="relative">
                    <Droplet className="w-4 h-4 text-[#8b95a5] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                    <select
                      id="authBlood"
                      value={bloodGroup}
                      onChange={(e) => {
                        setBloodGroup(e.target.value);
                        markTouched("bloodGroup");
                        if (error) setError(null);
                      }}
                      onBlur={() => markTouched("bloodGroup")}
                      aria-invalid={showError("bloodGroup", bloodError)}
                      className={`w-full h-11 pl-10 pr-3 rounded-lg bg-[#06080c] border text-sm text-white outline-none ${inputBorderClass("bloodGroup", bloodGroup, bloodError)}`}
                    >
                      <option value="">Select group</option>
                      {BLOOD_GROUPS.map((bg) => (
                        <option key={bg} value={bg}>
                          {bg}
                        </option>
                      ))}
                    </select>
                  </div>
                  {showError("bloodGroup", bloodError) && (
                    <FieldMessage error={bloodError} />
                  )}
                </div>

                <div>
                  <label htmlFor="authCity" className="block text-xs font-semibold text-[#d1d5db] mb-1.5">
                    City <span className="text-[#ff5252]">*</span>
                  </label>
                  <SearchableCitySelect
                    id="authCity"
                    value={city}
                    required
                    placeholder="Select city..."
                    onChange={(nextCity) => {
                      setCity(nextCity);
                      markTouched("city");
                      if (error) setError(null);
                    }}
                    onBlur={() => markTouched("city")}
                    error={showError("city", cityError) ? cityError : null}
                    isValid={showValid("city", city, cityError)}
                  />
                  {showError("city", cityError) && (
                    <FieldMessage error={cityError} />
                  )}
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
                    {ASSIGNABLE_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {mode !== "forgot" ? (
          <>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="authPassword" className="block text-xs font-semibold text-[#d1d5db]">
                  Password <span className="text-[#ff5252]">*</span>
                </label>
                {mode === "login" && (
                  <button
                    type="button"
                    onClick={() => switchMode("forgot")}
                    className="text-[11px] font-semibold text-[#ff5252] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8b95a5] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="authPassword"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    markTouched("password");
                    if (error) setError(null);
                  }}
                  onBlur={() => markTouched("password")}
                  aria-invalid={showError("password", passwordError)}
                  aria-describedby={showError("password", passwordError) ? "authPassword-error" : undefined}
                  placeholder={mode === "login" ? "Enter your password" : "Create strong password (min 8 chars)"}
                  className={`w-full h-11 pl-10 pr-11 rounded-lg bg-[#06080c] border text-sm text-white outline-none ${inputBorderClass("password", password, passwordError)}`}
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
              {mode === "signup" && <PasswordStrengthMeter strength={passwordStrength} />}
              {showError("password", passwordError) && (
                <FieldMessage id="authPassword-error" error={passwordError} />
              )}
            </div>

            {mode === "signup" && (
              <div>
                <label htmlFor="authConfirmPassword" className="block text-xs font-semibold text-[#d1d5db] mb-1.5">
                  Confirm Password <span className="text-[#ff5252]">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8b95a5] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    id="authConfirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      markTouched("confirmPassword");
                      if (error) setError(null);
                    }}
                    onBlur={() => markTouched("confirmPassword")}
                    aria-invalid={showError("confirmPassword", confirmPasswordError)}
                    placeholder="Re-enter your password"
                    className={`w-full h-11 pl-10 pr-11 rounded-lg bg-[#06080c] border text-sm text-white outline-none ${inputBorderClass("confirmPassword", confirmPassword, confirmPasswordError)}`}
                  />
                  <button
                    type="button"
                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8b95a5] hover:text-white cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {showError("confirmPassword", confirmPasswordError) ? (
                  <FieldMessage error={confirmPasswordError} />
                ) : showValid("confirmPassword", confirmPassword, confirmPasswordError) ? (
                  <FieldMessage validText="Passwords match" />
                ) : null}
              </div>
            )}

            {mode === "signup" && (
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
            )}
          </>
        ) : (
          resetCodeSent && (
            <div className="space-y-3">
              <div>
                <label htmlFor="resetCode" className="block text-xs font-semibold text-[#d1d5db] mb-1.5">
                  6-Digit Verification Code <span className="text-[#ff5252]">*</span>
                </label>
                <input
                  id="resetCode"
                  type="text"
                  inputMode="numeric"
                  value={enteredCode}
                  onChange={(e) => {
                    setEnteredCode(e.target.value);
                    markTouched("enteredCode");
                    if (error) setError(null);
                  }}
                  onBlur={() => markTouched("enteredCode")}
                  placeholder="Enter 6-digit code"
                  className={`w-full h-11 px-3.5 rounded-lg bg-[#06080c] border font-mono-tabular text-sm text-white outline-none ${inputBorderClass("enteredCode", enteredCode, resetCodeError)}`}
                />
                {showError("enteredCode", resetCodeError) && (
                  <FieldMessage error={resetCodeError} />
                )}
              </div>
              <div>
                <label htmlFor="newPass" className="block text-xs font-semibold text-[#d1d5db] mb-1.5">
                  New Password <span className="text-[#ff5252]">*</span>
                </label>
                <div className="relative">
                  <input
                    id="newPass"
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      markTouched("newPassword");
                      if (error) setError(null);
                    }}
                    onBlur={() => markTouched("newPassword")}
                    placeholder="At least 8 characters with uppercase & number"
                    className={`w-full h-11 pl-3.5 pr-11 rounded-lg bg-[#06080c] border text-sm text-white outline-none ${inputBorderClass("newPassword", newPassword, newPasswordError)}`}
                  />
                  <button
                    type="button"
                    aria-label={showNewPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8b95a5] hover:text-white cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <PasswordStrengthMeter strength={passwordStrength} />
                {showError("newPassword", newPasswordError) && (
                  <FieldMessage error={newPasswordError} />
                )}
              </div>
              <div>
                <label htmlFor="confirmNewPass" className="block text-xs font-semibold text-[#d1d5db] mb-1.5">
                  Confirm New Password <span className="text-[#ff5252]">*</span>
                </label>
                <input
                  id="confirmNewPass"
                  type={showNewPassword ? "text" : "password"}
                  value={confirmNewPassword}
                  onChange={(e) => {
                    setConfirmNewPassword(e.target.value);
                    markTouched("confirmNewPassword");
                    if (error) setError(null);
                  }}
                  onBlur={() => markTouched("confirmNewPassword")}
                  placeholder="Re-enter new password"
                  className={`w-full h-11 px-3.5 rounded-lg bg-[#06080c] border text-sm text-white outline-none ${inputBorderClass("confirmNewPassword", confirmNewPassword, confirmNewPasswordError)}`}
                />
                {showError("confirmNewPassword", confirmNewPasswordError) && (
                  <FieldMessage error={confirmNewPasswordError} />
                )}
              </div>
            </div>
          )
        )}

        <AnimatePresence>
          {infoMsg && (
            <motion.div
              role="status"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-3 rounded-lg bg-emerald-500/12 border border-emerald-500/40 text-xs text-emerald-300 flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{infoMsg}</span>
            </motion.div>
          )}
          {error && (
            <motion.div
              role="alert"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-3 rounded-lg bg-red-500/12 border border-red-500/40 text-xs text-red-400"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="submit"
          disabled={isSubmitting}
          whileTap={isSubmitting ? undefined : { scale: 0.985 }}
          className="btn-sheen w-full h-11 rounded-lg bg-[#e60000] hover:bg-[#c40000] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-bold transition-colors cursor-pointer"
        >
          {isSubmitting
            ? mode === "login"
              ? "Signing In..."
              : mode === "signup"
                ? "Creating Account..."
                : "Updating Password..."
            : mode === "login"
              ? "Login Securely"
              : mode === "signup"
                ? "Create Verified Account"
                : resetCodeSent
                  ? "Verify Code & Update Password"
                  : "Generate Reset Verification Code"}
        </motion.button>
      </form>
    </ModalShell>
  );
}

export {
  LoginSignupModal,
  getStoredUsers,
  saveStoredUsers
};
