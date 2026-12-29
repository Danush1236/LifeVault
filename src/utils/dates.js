export function getTodayISO() {
  const now = /* @__PURE__ */ new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
export function addDaysISO(baseISO, days) {
  const [y, m, d] = baseISO.slice(0, 10).split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(
    dt.getDate()
  ).padStart(2, "0")}`;
}
export function addMonthsISO(baseISO, months) {
  const [y, m, d] = baseISO.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return baseISO;
  const dt = new Date(y, m - 1 + months, d);
  const expectedMonth = (m - 1 + months) % 12;
  const normalizedExpected = expectedMonth < 0 ? expectedMonth + 12 : expectedMonth;
  if (dt.getMonth() !== normalizedExpected) {
    dt.setDate(0);
  }
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(
    dt.getDate()
  ).padStart(2, "0")}`;
}
export function daysUntil(targetISO) {
  if (!targetISO) return null;
  const todayStr = getTodayISO();
  const [ty, tm, td] = todayStr.split("-").map(Number);
  const [y, m, d] = targetISO.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return null;
  const today = new Date(ty, tm - 1, td);
  const target = new Date(y, m - 1, d);
  return Math.round((target.getTime() - today.getTime()) / (1e3 * 60 * 60 * 24));
}
function calendarPartsDiff(fromISO, toISO) {
  const [fy, fm, fd] = fromISO.slice(0, 10).split("-").map(Number);
  const [ty, tm, td] = toISO.slice(0, 10).split("-").map(Number);
  const fromKey = fy * 1e4 + fm * 100 + fd;
  const toKey = ty * 1e4 + tm * 100 + td;
  const start = fromKey <= toKey ? { y: fy, m: fm - 1, d: fd } : { y: ty, m: tm - 1, d: td };
  const end = fromKey <= toKey ? { y: ty, m: tm - 1, d: td } : { y: fy, m: fm - 1, d: fd };
  let years = end.y - start.y;
  let months = end.m - start.m;
  let days = end.d - start.d;
  if (days < 0) {
    months -= 1;
    const prevMonthDays = new Date(end.y, end.m, 0).getDate();
    days += prevMonthDays;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months, days };
}
export function formatRelativeDuration(targetISO, baseISO = getTodayISO()) {
  if (!targetISO) return "";
  const { years, months, days } = calendarPartsDiff(baseISO, targetISO);
  if (years > 0) {
    if (months > 0) return `${years}y ${months}mo`;
    if (days > 0) return `${years}y ${days}d`;
    return `${years}y`;
  }
  if (months > 0) {
    if (days > 0) return `${months}mo ${days}d`;
    return `${months}mo`;
  }
  if (days === 1) return "1 day";
  return `${days} days`;
}
export function formatExpiryCountdown(status, expiryDate, daysRemaining) {
  if (status === "none") return "No warranty";
  if (status === "unknown" || !expiryDate) return "Unknown dates";
  const diff = daysRemaining !== void 0 && daysRemaining !== null ? daysRemaining : daysUntil(expiryDate);
  if (diff === null) return "Unknown dates";
  if (diff === 0) return "Expires today";
  if (diff === 1) return "Expires tomorrow";
  if (diff === -1) return "Expired yesterday";
  const duration = formatRelativeDuration(expiryDate);
  if (diff > 1) return `Expires in ${duration}`;
  return `Expired ${duration} ago`;
}
export function formatShortDate(iso) {
  if (!iso) return "\u2014";
  const clean = iso.slice(0, 10);
  const [y, m, d] = clean.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}
export function formatMonthYear(iso) {
  if (!iso) return "\u2014";
  const clean = iso.slice(0, 10);
  const [y, m, d] = clean.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}
export function resolveWarrantyExpiry(w) {
  if (w.expiryDate) return w.expiryDate;
  if (w.startDate && w.durationMonths && w.durationMonths > 0) {
    return addMonthsISO(w.startDate, w.durationMonths);
  }
  return void 0;
}
export function evaluateWarranty(warranty, warningWindowDays = 30) {
  const expiryDate = resolveWarrantyExpiry(warranty);
  if (!expiryDate || !warranty.confirmed) {
    return { status: "unknown", expiryDate, daysRemaining: null };
  }
  const diff = daysUntil(expiryDate);
  if (diff === null) return { status: "unknown", expiryDate, daysRemaining: null };
  if (diff < 0) return { status: "expired", expiryDate, daysRemaining: diff };
  if (diff <= warningWindowDays) return { status: "expiring", expiryDate, daysRemaining: diff };
  return { status: "active", expiryDate, daysRemaining: diff };
}
export function evaluateProductWarranty(product, warningWindowDays = 30) {
  if (product.warrantyAvailability === "no") {
    return {
      status: "none",
      primaryWarranty: null,
      daysRemaining: null,
      label: "No warranty",
      shortLabel: "No warranty",
      detailText: "Purchase record saved"
    };
  }
  if (product.warrantyAvailability === "unknown" || product.warranties.length === 0) {
    return {
      status: "unknown",
      primaryWarranty: product.warranties[0] || null,
      daysRemaining: null,
      label: "Unknown",
      shortLabel: "Unconfirmed",
      detailText: "Warranty dates not confirmed"
    };
  }
  const evaluated = product.warranties.map((w) => ({
    warranty: w,
    ...evaluateWarranty(w, warningWindowDays)
  }));
  const confirmed = evaluated.filter((e) => e.expiryDate && e.warranty.confirmed);
  if (confirmed.length === 0) {
    return {
      status: "unknown",
      primaryWarranty: product.warranties[0],
      daysRemaining: null,
      label: "Unknown",
      shortLabel: "Unconfirmed",
      detailText: "Warranty dates not confirmed"
    };
  }
  confirmed.sort((a, b) => (b.expiryDate || "").localeCompare(a.expiryDate || ""));
  const best = confirmed[0];
  const diff = best.daysRemaining;
  const detailText = formatExpiryCountdown(best.status, best.expiryDate, diff);
  const statusLabels = {
    active: { label: "Under warranty", shortLabel: "Active" },
    expiring: { label: "Expiring soon", shortLabel: "Expiring soon" },
    expired: { label: "Expired", shortLabel: "Expired" },
    none: { label: "No warranty", shortLabel: "No warranty" },
    unknown: { label: "Unknown", shortLabel: "Unconfirmed" }
  };
  return {
    status: best.status,
    primaryWarranty: best.warranty,
    expiryDate: best.expiryDate,
    startDate: best.warranty.startDate,
    daysRemaining: diff,
    label: statusLabels[best.status].label,
    shortLabel: statusLabels[best.status].shortLabel,
    detailText
  };
}
export function formatDurationLabel(months) {
  if (!months) return "Custom period";
  if (months < 12) return `${months} month${months === 1 ? "" : "s"}`;
  const years = months / 12;
  if (Number.isInteger(years)) return `${years} year${years === 1 ? "" : "s"}`;
  return `${months} months`;
}
export function formatCurrency(amount, currency = "LKR") {
  if (amount === void 0 || amount === null || Number.isNaN(amount)) return "\u2014";
  const decimals = Number.isInteger(amount) ? 0 : 2;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    })}`;
  }
}
export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
export const PRODUCT_CATEGORIES = [
  "Electronics",
  "Computers",
  "Appliances",
  "Audio",
  "Photography",
  "Home",
  "Tools",
  "Other"
];
export const DOCUMENT_KIND_LABELS = {
  receipt: "Purchase receipt",
  invoice: "Tax invoice",
  warranty_card: "Warranty card",
  warranty_certificate: "Warranty certificate",
  confirmation: "Order confirmation",
  service_document: "Service document",
  other: "Supporting document"
};
export const WARRANTY_TYPE_LABELS = {
  manufacturer: "Manufacturer warranty",
  seller: "Seller warranty",
  extended: "Extended warranty"
};
export const STATUS_COLORS = {
  active: "text-[#159B67]",
  expiring: "text-[#D99118]",
  expired: "text-[#DC4545]",
  none: "text-[#697386]",
  unknown: "text-[#7C8798]"
};
export const STATUS_BG_COLORS = {
  active: "bg-[#ECF8F3] text-[#159B67]",
  expiring: "bg-[#FEF6E8] text-[#B8770D]",
  expired: "bg-[#FDEEEE] text-[#DC4545]",
  none: "bg-[#F2F4F7] text-[#5C6676]",
  unknown: "bg-[#F2F4F7] text-[#5C6676]"
};
