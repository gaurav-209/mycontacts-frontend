// Days until this contact's next birthday (0 = today), or null when no birthday is saved.
// Birthdays are stored as UTC midnight, so read the UTC month/day to avoid a time-zone shift.
export function daysToBirthday(iso) {
  if (!iso) return null;
  const b = new Date(iso);
  if (Number.isNaN(b.getTime())) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const next = new Date(today.getFullYear(), b.getUTCMonth(), b.getUTCDate());
  if (next < today) next.setFullYear(today.getFullYear() + 1);
  return Math.round((next - today) / 86400000);
}

export const RELATIONSHIPS = {
  family: { label: "Family", color: "bg-rose-50 text-rose-700" },
  friend: { label: "Friend", color: "bg-violet-50 text-violet-700" },
  work: { label: "Work", color: "bg-sky-50 text-sky-700" },
  client: { label: "Client", color: "bg-emerald-50 text-emerald-700" },
  other: { label: "Other", color: "bg-slate-100 text-slate-600" },
};

// Whole days since a date (0 = today), or null when there is no date.
export const daysSince = (iso) => (iso ? Math.max(0, Math.floor((Date.now() - new Date(iso)) / 86400000)) : null);

export function timeAgo(iso) {
  const d = daysSince(iso);
  if (d === null) return "Never";
  if (d === 0) return "Today";
  if (d === 1) return "Yesterday";
  if (d < 30) return `${d} days ago`;
  if (d < 365) return `${Math.floor(d / 30)} mo ago`;
  return `${Math.floor(d / 365)} yr ago`;
}

export const CATCH_UP_DAYS = 90; // "needs a catch-up" = not contacted in this many days (or never)
export const needsCatchUp = (c) => (daysSince(c.lastContacted) ?? Infinity) >= CATCH_UP_DAYS;

// "example.com" → "https://example.com" so it works as a link.
export const toUrl = (v) => (/^https?:\/\//i.test(v) ? v : `https://${v}`);

export const initials =(name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "?";

const COLORS = ["bg-blue-500", "bg-emerald-500", "bg-violet-500", "bg-rose-500", "bg-amber-500", "bg-cyan-500", "bg-fuchsia-500", "bg-teal-500"];
// Same name → same colour every time.
export const avatarColor = (name = "") => COLORS[[...name].reduce((n, ch) => n + ch.charCodeAt(0), 0) % COLORS.length];

// Unique, non-empty values of a field across contacts, sorted A–Z (for the filter dropdowns).
export const uniqueValues = (contacts, get) =>
  [...new Set(contacts.flatMap((c) => [get(c)].flat()).map((v) => v?.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b));

export const SORTS = {
  "name-asc": { label: "Name A–Z", fn: (a, b) => a.name.localeCompare(b.name) },
  "name-desc": { label: "Name Z–A", fn: (a, b) => b.name.localeCompare(a.name) },
  newest: { label: "Recently added", fn: (a, b) => new Date(b.createdAt) - new Date(a.createdAt) },
  updated: { label: "Recently updated", fn: (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt) },
  birthday: {
    label: "Next birthday",
    fn: (a, b) => (daysToBirthday(a.birthday) ?? 999) - (daysToBirthday(b.birthday) ?? 999),
  },
  contacted: {
    label: "Longest since contact",
    fn: (a, b) => (daysSince(b.lastContacted) ?? Infinity) - (daysSince(a.lastContacted) ?? Infinity) || a.name.localeCompare(b.name),
  },
};

const CSV_COLUMNS = ["name", "email", "phone", "altPhone", "relationship", "company", "jobTitle", "website", "linkedin", "address", "city", "state", "country", "postalCode", "birthday", "lastContacted", "tags", "notes", "isFavorite"];

// Download the given contacts as a CSV file (opens in Excel / Google Sheets).
export function downloadCsv(contacts) {
  const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const value = (c, k) => (k === "tags" ? (c.tags || []).join("; ") : k === "birthday" || k === "lastContacted" ? c[k]?.slice(0, 10) : c[k]);
  const csv = [CSV_COLUMNS.join(","), ...contacts.map((c) => CSV_COLUMNS.map((k) => cell(value(c, k))).join(","))].join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: "contacts.csv" });
  a.click();
  URL.revokeObjectURL(url);
}

// [[value, count], …] for a field, most common first (for the "top companies / cities" lists).
export const countBy = (contacts, get) =>
  Object.entries(contacts.reduce((acc, c) => {
    const v = get(c)?.trim();
    if (v) acc[v] = (acc[v] || 0) + 1;
    return acc;
  }, {})).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

// "12 Mar" (birthdays are stored as UTC midnight).
export const shortDate = (iso) => new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", timeZone: "UTC" });
