import { BLOOD_GROUPS } from "../data/initialData";
import { sanitizeText } from "./security";

const NAME_CHAR_REGEX = /^[\p{L}\s.'-]+$/u;
const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const CITY_CHAR_REGEX = /^[\p{L}\s.'-]+$/u;

export function validateName(value, { required = true, label = "Full name" } = {}) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) {
    return required ? `${label} is required.` : null;
  }
  if (trimmed.length < 2) {
    return `${label} must be at least 2 characters.`;
  }
  if (trimmed.length > 80) {
    return `${label} must be 80 characters or fewer.`;
  }
  if (!NAME_CHAR_REGEX.test(trimmed)) {
    return `${label} can only contain letters, spaces, dots, hyphens, or apostrophes.`;
  }
  if (!/\p{L}/u.test(trimmed)) {
    return `${label} must include alphabetic characters.`;
  }
  return null;
}

export function validateEmail(value, { required = true } = {}) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) {
    return required ? "Email address is required." : null;
  }
  if (/\s/.test(trimmed) || !EMAIL_REGEX.test(trimmed)) {
    return "Enter a valid email address (e.g. name@example.com).";
  }
  return null;
}

export function getPasswordStrength(password) {
  const val = String(password ?? "");
  const checks = {
    minLength: val.length >= 8,
    hasUpper: /[A-Z]/.test(val),
    hasLower: /[a-z]/.test(val),
    hasNumber: /\d/.test(val),
    hasSpecial: /[^A-Za-z0-9]/.test(val)
  };

  const varietyCount =
    Number(checks.hasUpper) +
    Number(checks.hasLower) +
    Number(checks.hasNumber) +
    Number(checks.hasSpecial);

  let score = 0;
  if (val.length >= 8) score += 1;
  if (varietyCount >= 2) score += 1;
  if (varietyCount >= 3 && val.length >= 8) score += 1;
  if (varietyCount === 4 && val.length >= 10) score += 1;

  const meetsMinimum = checks.minLength && checks.hasLower && checks.hasUpper && (checks.hasNumber || checks.hasSpecial);

  if (!val) {
    return {
      score: 0,
      label: "",
      barColor: "bg-[#1e2533]",
      textColor: "text-[var(--text-secondary)]",
      meetsMinimum: false,
      checks
    };
  }

  if (!checks.minLength || score <= 1) {
    return {
      score: 1,
      label: !checks.minLength ? "Too Short" : "Weak",
      barColor: "bg-red-500",
      textColor: "text-red-400",
      meetsMinimum,
      checks
    };
  }

  if (score === 2 || !meetsMinimum) {
    return {
      score: 2,
      label: "Fair",
      barColor: "bg-amber-400",
      textColor: "text-amber-400",
      meetsMinimum,
      checks
    };
  }

  if (score === 3) {
    return {
      score: 3,
      label: "Good",
      barColor: "bg-sky-400",
      textColor: "text-sky-400",
      meetsMinimum,
      checks
    };
  }

  return {
    score: 4,
    label: "Strong",
    barColor: "bg-emerald-400",
    textColor: "text-emerald-400",
    meetsMinimum,
    checks
  };
}

export function validatePassword(value, { requireStrength = true } = {}) {
  const val = String(value ?? "");
  if (!val) {
    return "Password is required.";
  }
  if (!requireStrength) {
    return null;
  }
  if (val.length < 8) {
    return "Password must be at least 8 characters long.";
  }
  const strength = getPasswordStrength(val);
  if (!strength.checks.hasUpper || !strength.checks.hasLower) {
    return "Password must include both uppercase and lowercase letters.";
  }
  if (!strength.checks.hasNumber && !strength.checks.hasSpecial) {
    return "Password must include at least one number or special character.";
  }
  return null;
}

export function validateConfirmPassword(password, confirmPassword) {
  const confirm = String(confirmPassword ?? "");
  if (!confirm) {
    return "Please confirm your password.";
  }
  if (confirm !== String(password ?? "")) {
    return "Passwords do not match.";
  }
  return null;
}

/**
 * Extracts normalized 10-digit Indian mobile number if valid, otherwise returns null.
 * Accepts formats such as: 9876543210, +91 98765 43210, 09876543210, 91-9876543210.
 */
export function extractIndianMobileDigits(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  // Reject alphabetic characters early
  if (/[A-Za-z]/.test(raw)) return null;
  const digits = raw.replace(/\D/g, "");
  let ten = digits;
  if (digits.length === 12 && digits.startsWith("91")) {
    ten = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    ten = digits.slice(1);
  }
  if (!/^[6-9]\d{9}$/.test(ten)) {
    return null;
  }
  return ten;
}

export function formatIndianMobile(value) {
  const ten = extractIndianMobileDigits(value);
  if (!ten) return sanitizeText(String(value ?? ""), 24);
  return `+91 ${ten.slice(0, 5)} ${ten.slice(5)}`;
}

export function validateIndianMobile(value, { required = true } = {}) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) {
    return required ? "Mobile number is required." : null;
  }
  if (/[A-Za-z]/.test(trimmed)) {
    return "Mobile number cannot contain letters.";
  }
  const digits = extractIndianMobileDigits(trimmed);
  if (!digits) {
    return "Enter a valid 10-digit Indian mobile number (starting with 6–9).";
  }
  return null;
}

export function validateBloodGroup(value, { required = true } = {}) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) {
    return required ? "Please select a blood group." : null;
  }
  if (!BLOOD_GROUPS.includes(trimmed)) {
    return "Please select a valid blood group.";
  }
  return null;
}

export function validateCity(value, { required = true } = {}) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) {
    return required ? "Please select a city." : null;
  }
  if (trimmed.length < 2) {
    return "City name must be at least 2 characters.";
  }
  if (trimmed.length > 60) {
    return "City name must be 60 characters or fewer.";
  }
  if (!CITY_CHAR_REGEX.test(trimmed) || !/\p{L}/u.test(trimmed)) {
    return "City name can only contain letters, spaces, dots, or hyphens.";
  }
  return null;
}
