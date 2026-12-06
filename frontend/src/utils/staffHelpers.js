export const API_URL = import.meta.env.VITE_API_URL;

export const repairStatuses = [
  "Received",
  "Diagnosing",
  "Waiting for Parts",
  "Repairing",
  "Testing",
  "Ready for Pickup",
  "Completed",
];

export const ISSUE_CATEGORIES = [
  "Screen Problem",
  "Battery Problem",
  "Keyboard Problem",
  "Charging Problem",
  "Software Problem",
  "Operating System Problem",
  "Hardware Problem",
  "Other",
];

export function formatEstimationSource(source) {
  if (source === "automatic") return "Automatic";
  if (source === "manual") return "Manual";
  return "—";
}

export function formatDurationDays(days) {
  if (days === undefined || days === null || days === "") return "—";
  const value = Number(days);
  if (Number.isNaN(value)) return "—";
  return `${value} day${value === 1 ? "" : "s"}`;
}

export const ACTIVE_STATUSES = [
  "Received",
  "Diagnosing",
  "Waiting for Parts",
  "Repairing",
  "Testing",
];

export function getToken() {
  return sessionStorage.getItem("repairTrackToken");
}

export function clearToken() {
  sessionStorage.removeItem("repairTrackToken");
  window.dispatchEvent(new Event("repairtrack-auth-changed"));
}

export function authHeaders(token = getToken()) {
  return {
    Authorization: `Bearer ${token}`,
  };
}

export function jsonHeaders(token = getToken()) {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export function getStatusClass(status) {
  const statusClasses = {
    Received: "received",
    Diagnosing: "diagnosing",
    "Waiting for Parts": "waiting",
    Repairing: "repairing",
    Testing: "testing",
    "Ready for Pickup": "ready",
    Completed: "completed",
  };

  return statusClasses[status] || "default";
}

export function formatDate(date) {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(date) {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function matchesRepairSearch(repair, search) {
  const searchValue = search.trim().toLowerCase();
  if (!searchValue) return true;

  return [
    repair.repairId,
    repair.customer?.name,
    repair.customer?.phone,
    repair.device?.brand,
    repair.device?.model,
    repair.technician?.name,
  ].some((value) => String(value || "").toLowerCase().includes(searchValue));
}

export function getRepairStats(repairs) {
  const total = repairs.length;
  const ready = repairs.filter(
    (repair) => repair.repairStatus === "Ready for Pickup"
  ).length;
  const completed = repairs.filter(
    (repair) => repair.repairStatus === "Completed"
  ).length;
  const active = repairs.filter((repair) =>
    ACTIVE_STATUSES.includes(repair.repairStatus)
  ).length;
  const inProgress = repairs.filter(
    (repair) =>
      !["Ready for Pickup", "Completed"].includes(repair.repairStatus)
  ).length;

  return { total, active, ready, completed, inProgress };
}
