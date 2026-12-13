async function hashPassword(password) {
  const normalized = `bloodcare_v1:${password}`;
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(normalized);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hashBuffer)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  let h = 2166136261;
  for (let i = 0; i < normalized.length; i += 1) {
    h ^= normalized.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv_${(h >>> 0).toString(16)}`;
}
function sanitizeText(value, maxLen = 240) {
  return value.replace(/[<>]/g, "").trim().slice(0, maxLen);
}
function maskPhoneNumber(phone) {
  const cleaned = phone.trim();
  if (cleaned.length <= 4) return "\u2022\u2022\u2022\u2022";
  return `${cleaned.slice(0, 4)} \u2022\u2022\u2022\u2022 ${cleaned.slice(-4)}`;
}
function formatIsoDate(date) {
  return date.toISOString().split("T")[0];
}
function daysBetween(startIso, endDate = /* @__PURE__ */ new Date()) {
  const parsed = new Date(startIso);
  if (Number.isNaN(parsed.getTime())) return 0;
  const diffMs = endDate.getTime() - parsed.getTime();
  return Math.floor(diffMs / (1e3 * 60 * 60 * 24));
}
function exportRowsToCsv(filename, headers, rows) {
  const escapeCell = (cell) => {
    const str = String(cell ?? "");
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escapeCell).join(","), ...rows.map((r) => r.map(escapeCell).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
export {
  daysBetween,
  exportRowsToCsv,
  formatIsoDate,
  hashPassword,
  maskPhoneNumber,
  sanitizeText
};
