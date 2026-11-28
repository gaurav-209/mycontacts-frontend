import { useState } from "react";
import { RELATIONSHIPS } from "./utils";

const EMPTY = {
  name: "",
  email: "",
  phone: "",
  altPhone: "",
  relationship: "",
  website: "",
  linkedin: "",
  lastContacted: "",
  company: "",
  jobTitle: "",
  address: "",
  city: "",
  state: "",
  country: "",
  postalCode: "",
  birthday: "",
  tags: "",
  notes: "",
  isFavorite: false,
};

// Contact → form values (tags as "a, b", dates as yyyy-mm-dd for the date inputs).
const toForm = (c) =>
  c
    ? Object.fromEntries(
        Object.keys(EMPTY).map((k) => [
          k,
          k === "tags" ? (c.tags || []).join(", ") : k === "birthday" || k === "lastContacted" ? c[k]?.slice(0, 10) || "" : (c[k] ?? EMPTY[k]),
        ]),
      )
    : EMPTY;

const input = "w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";

function Field({ label, className = "", children }) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="mb-1 block font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}

// Add / edit form. Calls onSubmit with the cleaned values (tags as an array, empty dates as null).
export default function ContactForm({ contact, tagSuggestions = [], saving, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => toForm(contact));
  const bind = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });
  const current = [...new Set(form.tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean))];
  const unused = tagSuggestions.filter((t) => !current.includes(t));

  const submit = (e) => {
    e.preventDefault();
    onSubmit({ ...form, tags: current, birthday: form.birthday || null, lastContacted: form.lastContacted || null });
  };

  return (
    <form onSubmit={submit} className="grid max-h-[70vh] grid-cols-1 gap-4 overflow-y-auto pr-1 md:grid-cols-2">
      <Field label="Full name *">
        <input className={input} {...bind("name")} required autoFocus />
      </Field>
      <Field label="Email *">
        <input type="email" className={input} {...bind("email")} required />
      </Field>
      <Field label="Phone *">
        <input type="tel" className={input} {...bind("phone")} required />
      </Field>
      <Field label="Other phone">
        <input type="tel" className={input} {...bind("altPhone")} />
      </Field>
      <Field label="Relationship">
        <select className={input} {...bind("relationship")}>
          <option value="">Not set</option>
          {Object.entries(RELATIONSHIPS).map(([key, { label }]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Birthday">
        <input type="date" className={input} {...bind("birthday")} max={new Date().toISOString().slice(0, 10)} />
      </Field>
      <Field label="Company">
        <input className={input} {...bind("company")} />
      </Field>
      <Field label="Job title">
        <input className={input} {...bind("jobTitle")} />
      </Field>
      <Field label="Website">
        <input className={input} {...bind("website")} placeholder="example.com" />
      </Field>
      <Field label="LinkedIn">
        <input className={input} {...bind("linkedin")} placeholder="linkedin.com/in/…" />
      </Field>
      <Field label="Last contacted">
        <input type="date" className={input} {...bind("lastContacted")} max={new Date().toISOString().slice(0, 10)} />
      </Field>
      <Field label="Address">
        <input className={input} {...bind("address")} />
      </Field>
      <Field label="City">
        <input className={input} {...bind("city")} />
      </Field>
      <Field label="State">
        <input className={input} {...bind("state")} />
      </Field>
      <Field label="Country">
        <input className={input} {...bind("country")} />
      </Field>
      <Field label="Postal code">
        <input className={input} {...bind("postalCode")} />
      </Field>
      <Field label="Tags" className="md:col-span-2">
        <input className={input} {...bind("tags")} placeholder="family, work, gym" />
        <span className="mt-1 block text-xs text-slate-500">Separate with commas.</span>
      </Field>
      {unused.length > 0 && (
        <div className="-mt-2 flex flex-wrap items-center gap-1.5 text-xs md:col-span-2">
          <span className="text-slate-500">Add:</span>
          {unused.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setForm({ ...form, tags: [...current, t].join(", ") })}
              className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-700"
            >
              + {t}
            </button>
          ))}
        </div>
      )}
      <Field label="Notes" className="md:col-span-2">
        <textarea className={input} rows={3} {...bind("notes")} />
      </Field>

      <label className="flex items-center gap-2 text-sm md:col-span-2">
        <input type="checkbox" checked={form.isFavorite} onChange={(e) => setForm({ ...form, isFavorite: e.target.checked })} />
        <span>Mark as favorite</span>
      </label>

      <div className="flex justify-end gap-3 md:col-span-2">
        <button type="button" onClick={onCancel} className="rounded-lg bg-slate-100 px-4 py-2 hover:bg-slate-200">
          Cancel
        </button>
        <button type="submit" disabled={saving} className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-60">
          {saving ? "Saving…" : contact ? "Save changes" : "Add contact"}
        </button>
      </div>
    </form>
  );
}
