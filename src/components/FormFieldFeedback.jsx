import { AlertCircle, CheckCircle2 } from "lucide-react";

export function FieldMessage({ error, validText, id }) {
  if (error) {
    return (
      <p
        id={id}
        role="alert"
        className="mt-1 text-[11px] font-medium text-red-400 flex items-start gap-1 leading-snug"
      >
        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
        <span>{error}</span>
      </p>
    );
  }
  if (validText) {
    return (
      <p className="mt-1 text-[11px] font-medium text-emerald-400 flex items-center gap-1 leading-snug">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{validText}</span>
      </p>
    );
  }
  return null;
}

export function PasswordStrengthMeter({ strength }) {
  if (!strength || strength.score === 0) return null;
  const segments = [1, 2, 3, 4];
  const { checks } = strength;

  return (
    <div className="mt-2 space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <div className="flex-1 grid grid-cols-4 gap-1" aria-hidden="true">
          {segments.map((seg) => (
            <span
              key={seg}
              className={`h-1.5 rounded-full transition-colors ${
                seg <= strength.score ? strength.barColor : "bg-[#1e2533]"
              }`}
            />
          ))}
        </div>
        <span className={`font-bold shrink-0 ${strength.textColor}`}>
          {strength.label}
        </span>
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] text-[#8b95a5]">
        <span className={checks.minLength ? "text-emerald-400" : ""}>
          {checks.minLength ? "✓" : "○"} 8+ chars
        </span>
        <span className={checks.hasUpper ? "text-emerald-400" : ""}>
          {checks.hasUpper ? "✓" : "○"} Uppercase
        </span>
        <span className={checks.hasLower ? "text-emerald-400" : ""}>
          {checks.hasLower ? "✓" : "○"} Lowercase
        </span>
        <span className={checks.hasNumber || checks.hasSpecial ? "text-emerald-400" : ""}>
          {checks.hasNumber || checks.hasSpecial ? "✓" : "○"} Number / Symbol
        </span>
      </div>
    </div>
  );
}
