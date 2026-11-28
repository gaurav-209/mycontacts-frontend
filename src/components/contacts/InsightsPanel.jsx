import { FiUsers, FiStar, FiGift, FiClock, FiDatabase, FiTrash2 } from "react-icons/fi";
import { RELATIONSHIPS, CATCH_UP_DAYS, daysToBirthday, countBy, initials, avatarColor } from "./utils";

const card = "rounded-xl border border-slate-200 bg-white p-4 shadow-sm";
const heading = "mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500";

function Section({ title, children }) {
  return (
    <section className={card}>
      <h3 className={heading}>{title}</h3>
      {children}
    </section>
  );
}

// A clickable row with a count and a bar sized against the largest count.
function BarRow({ label, count, max, color = "bg-blue-500", active, onClick }) {
  return (
    <button onClick={onClick} aria-pressed={active} className={`group block w-full rounded-lg px-2 py-1.5 text-left ${active ? "bg-blue-50" : "hover:bg-slate-50"}`}>
      <span className="flex items-center justify-between text-sm">
        <span className={`truncate ${active ? "font-semibold text-blue-700" : "text-slate-700"}`}>{label}</span>
        <span className="ml-2 tabular-nums text-slate-500">{count}</span>
      </span>
      <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-slate-100">
        <span className={`block h-full rounded-full ${color}`} style={{ width: `${(count / max) * 100}%` }} />
      </span>
    </button>
  );
}

const REL_BAR = { family: "bg-rose-400", friend: "bg-violet-400", work: "bg-sky-400", client: "bg-emerald-400", other: "bg-slate-400" };

// Left-hand panel: headline numbers and breakdowns. Every row filters the table when clicked (click again to undo).
export default function InsightsPanel({ contacts, stats, loading, filters, set, onOpen, demo }) {
  const tiles = [
    { label: "Contacts", value: stats.total, icon: FiUsers, color: "text-blue-600 bg-blue-50", view: "all" },
    { label: "Favorites", value: stats.favorites, icon: FiStar, color: "text-amber-600 bg-amber-50", view: "favorites" },
    { label: "Birthdays soon", value: stats.birthdays, icon: FiGift, color: "text-pink-600 bg-pink-50", view: "birthdays" },
    { label: `No contact ${CATCH_UP_DAYS}d+`, value: stats.catchup, icon: FiClock, color: "text-orange-600 bg-orange-50", view: "catchup" },
  ];

  const relationships = [...Object.keys(RELATIONSHIPS).map((key) => [key, contacts.filter((c) => c.relationship === key).length])].filter(([, n]) => n);
  const relMax = Math.max(1, ...relationships.map(([, n]) => n));
  const companies = countBy(contacts, (c) => c.company).slice(0, 5);
  const cities = countBy(contacts, (c) => c.city).slice(0, 5);
  const birthdays = contacts
    .map((c) => ({ c, days: daysToBirthday(c.birthday) }))
    .filter(({ days }) => days !== null && days <= 30)
    .sort((a, b) => a.days - b.days)
    .slice(0, 5);
  const toggle = (key, value) => set({ [key]: filters[key] === value ? "" : value });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {tiles.map(({ label, value, icon, color, view }) => {
          const Icon = icon;
          const active = view !== "all" && filters.view === view;
          return (
            <button
              key={label}
              onClick={() => set({ view: active ? "all" : view })}
              aria-pressed={active}
              className={`rounded-xl border bg-white p-3 text-left shadow-sm transition-colors ${active ? "border-blue-500 ring-2 ring-blue-500/20" : "border-slate-200 hover:border-slate-300"}`}
            >
              <span className={`grid h-8 w-8 place-items-center rounded-lg ${color}`}>
                <Icon className="h-4 w-4" />
              </span>
              <span className="mt-2 block text-2xl font-semibold leading-none text-slate-900">{loading ? "–" : value}</span>
              <span className="mt-1 block text-xs text-slate-500">{label}</span>
            </button>
          );
        })}
      </div>

      {/* The breakdowns need room; phones get the tiles only and use the filters above the list. */}
      <div className="hidden space-y-4 lg:block">
        {relationships.length > 0 && (
          <Section title="By relationship">
            <div className="-mx-2 space-y-0.5">
              {relationships.map(([key, n]) => (
                <BarRow key={key} label={RELATIONSHIPS[key].label} count={n} max={relMax} color={REL_BAR[key]} active={filters.relationship === key} onClick={() => toggle("relationship", key)} />
              ))}
            </div>
          </Section>
        )}

        {birthdays.length > 0 && (
          <Section title="Upcoming birthdays">
            <ul className="-mx-2 space-y-0.5">
              {birthdays.map(({ c, days }) => (
                <li key={c._id}>
                  <button onClick={() => onOpen(c)} className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-slate-50">
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-semibold text-white ${avatarColor(c.name)}`}>{initials(c.name)}</span>
                    <span className="min-w-0 flex-1 truncate text-sm text-slate-700">{c.name}</span>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${days <= 7 ? "bg-pink-100 text-pink-700" : "bg-slate-100 text-slate-600"}`}>
                      {days === 0 ? "Today 🎉" : days === 1 ? "Tomorrow" : `${days} days`}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {companies.length > 0 && (
          <Section title="Top companies">
            <div className="-mx-2 space-y-0.5">
              {companies.map(([name, n]) => (
                <BarRow key={name} label={name} count={n} max={companies[0][1]} color="bg-emerald-400" active={filters.company === name} onClick={() => toggle("company", name)} />
              ))}
            </div>
          </Section>
        )}

        {cities.length > 0 && (
          <Section title="Top cities">
            <div className="-mx-2 space-y-0.5">
              {cities.map(([name, n]) => (
                <BarRow key={name} label={name} count={n} max={cities[0][1]} color="bg-violet-400" active={filters.city === name} onClick={() => toggle("city", name)} />
              ))}
            </div>
          </Section>
        )}

        {!loading && (
          <section className="rounded-xl border border-dashed border-slate-300 p-4">
            <h3 className={heading}>Sample data</h3>
            <p className="mb-3 text-sm text-slate-500">
              {demo.count ? `${demo.count} demo contacts (tagged #demo) are loaded.` : `Load ${demo.total} sample contacts to try the filters and charts.`}
            </p>
            <button
              onClick={demo.count ? demo.remove : demo.add}
              disabled={demo.busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              {demo.count ? <FiTrash2 /> : <FiDatabase />}
              {demo.busy ? "Working…" : demo.count ? "Remove demo contacts" : "Add demo contacts"}
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
