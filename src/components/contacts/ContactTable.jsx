import { FiStar, FiEdit2, FiTrash2, FiCheck, FiArrowUp, FiArrowDown } from "react-icons/fi";
import { RELATIONSHIPS, daysToBirthday, timeAgo, needsCatchUp, daysSince, initials, avatarColor, shortDate } from "./utils";

// Column headers that sort the table. Name flips A–Z / Z–A; the others pick their sort.
const SORTABLE = { name: ["name-asc", "name-desc"], birthday: ["birthday"], contacted: ["contacted"] };

function Th({ children, sortKey, sort, onSort, className = "" }) {
  const options = SORTABLE[sortKey];
  if (!options) return <th className={`whitespace-nowrap px-3 py-2.5 font-medium ${className}`}>{children}</th>;
  const active = options.includes(sort);
  const next = active && options.length > 1 ? options[(options.indexOf(sort) + 1) % options.length] : options[0];
  return (
    <th className={`whitespace-nowrap px-3 py-2.5 font-medium ${className}`} aria-sort={active ? (sort === "name-desc" ? "descending" : "ascending") : undefined}>
      <button onClick={() => onSort(next)} className={`inline-flex items-center gap-1 uppercase tracking-wide hover:text-slate-900 ${active ? "text-slate-900" : ""}`}>
        {children}
        {active && (sort === "name-desc" ? <FiArrowDown className="h-3 w-3" /> : <FiArrowUp className="h-3 w-3" />)}
      </button>
    </th>
  );
}

const iconBtn = "rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700";

// Desktop contacts table. Clicking a row opens the full details; the buttons act without opening it.
export default function ContactTable({ contacts, sort, onSort, onOpen, onEdit, onDelete, onToggleFavorite, onContacted, onTagClick }) {
  const stop = (fn) => (e) => {
    e.stopPropagation();
    fn();
  };

  return (
    <table className="w-full text-left text-sm">
      <thead className="sticky top-0 z-10 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 shadow-[inset_0_-1px_0_theme(colors.slate.200)]">
        <tr>
          <Th sortKey="name" sort={sort} onSort={onSort} className="pl-4">
            Name
          </Th>
          <Th>Contact</Th>
          <Th className="hidden 2xl:table-cell">Relationship</Th>
          <Th className="hidden 2xl:table-cell">Location</Th>
          <Th className="hidden min-[1700px]:table-cell">Tags</Th>
          <Th sortKey="birthday" sort={sort} onSort={onSort} className="hidden xl:table-cell">
            Birthday
          </Th>
          <Th sortKey="contacted" sort={sort} onSort={onSort}>
            <span className="hidden xl:inline">Last contacted</span>
            <span className="xl:hidden">Contacted</span>
          </Th>
          <th className="px-3 py-2.5 pr-4 text-right font-medium">
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {contacts.map((c) => {
          const rel = RELATIONSHIPS[c.relationship];
          const days = daysToBirthday(c.birthday);
          const stale = needsCatchUp(c);
          const work = [c.jobTitle, c.company].filter(Boolean).join(" @ ");
          return (
            <tr key={c._id} onClick={() => onOpen(c)} className="group cursor-pointer hover:bg-blue-50/40">
              <td className="py-2.5 pl-4 pr-3">
                <div className="flex items-center gap-3">
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-semibold text-white ${avatarColor(c.name)}`} aria-hidden>
                    {initials(c.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 font-medium text-slate-900">
                      <span className="truncate">{c.name}</span>
                      {c.isFavorite && <FiStar className="h-3.5 w-3.5 shrink-0 text-amber-500" fill="currentColor" aria-label="Favorite" />}
                    </p>
                    {work && <p className="max-w-[11rem] truncate xl:max-w-[16rem] text-xs text-slate-500">{work}</p>}
                  </div>
                </div>
              </td>
              <td className="px-3 py-2.5">
                <a href={`mailto:${c.email}`} onClick={(e) => e.stopPropagation()} className="block max-w-[12rem] truncate text-blue-600 xl:max-w-[14rem] hover:underline">
                  {c.email}
                </a>
                <a href={`tel:${c.phone}`} onClick={(e) => e.stopPropagation()} className="block whitespace-nowrap text-xs text-slate-500 hover:text-slate-800">
                  {c.phone}
                </a>
              </td>
              <td className="hidden px-3 py-2.5 2xl:table-cell">{rel ? <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${rel.color}`}>{rel.label}</span> : <span className="text-slate-300">—</span>}</td>
              <td className="hidden px-3 py-2.5 text-slate-600 2xl:table-cell">{[c.city, c.country].filter(Boolean).join(", ") || <span className="text-slate-300">—</span>}</td>
              <td className="hidden px-3 py-2.5 min-[1700px]:table-cell">
                <div className="flex flex-wrap gap-1">
                  {(c.tags || []).slice(0, 3).map((t) => (
                    <button key={t} onClick={stop(() => onTagClick(t))} className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 hover:bg-blue-100">
                      #{t}
                    </button>
                  ))}
                  {c.tags?.length > 3 && <span className="text-xs text-slate-400">+{c.tags.length - 3}</span>}
                </div>
              </td>
              <td className="hidden whitespace-nowrap px-3 py-2.5 xl:table-cell">
                {c.birthday ? (
                  <span className="flex items-center gap-1.5 text-slate-600">
                    {shortDate(c.birthday)}
                    {days <= 30 && <span className={`rounded-full px-1.5 py-0.5 text-[11px] font-medium ${days <= 7 ? "bg-pink-100 text-pink-700" : "bg-slate-100 text-slate-600"}`}>{days === 0 ? "today" : `${days}d`}</span>}
                  </span>
                ) : (
                  <span className="text-slate-300">—</span>
                )}
              </td>
              <td className={`whitespace-nowrap px-3 py-2.5 ${stale ? "font-medium text-orange-600" : "text-slate-600"}`}>{timeAgo(c.lastContacted)}</td>
              <td className="whitespace-nowrap px-3 py-2.5 pr-4 text-right">
                <div className="inline-flex items-center gap-0.5">
                  {daysSince(c.lastContacted) !== 0 && (
                    <button onClick={stop(() => onContacted(c))} className={`${iconBtn} hover:!text-emerald-600`} title="Mark as contacted today" aria-label={`Mark ${c.name} as contacted today`}>
                      <FiCheck className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    onClick={stop(() => onToggleFavorite(c))}
                    className={`${iconBtn} ${c.isFavorite ? "!text-amber-500" : ""}`}
                    title={c.isFavorite ? "Remove from favorites" : "Add to favorites"}
                    aria-label={c.isFavorite ? `Remove ${c.name} from favorites` : `Add ${c.name} to favorites`}
                    aria-pressed={c.isFavorite}
                  >
                    <FiStar className="h-4 w-4" fill={c.isFavorite ? "currentColor" : "none"} />
                  </button>
                  <button onClick={stop(() => onEdit(c))} className={iconBtn} title="Edit" aria-label={`Edit ${c.name}`}>
                    <FiEdit2 className="h-4 w-4" />
                  </button>
                  <button onClick={stop(() => onDelete(c))} className={`${iconBtn} hover:!bg-red-50 hover:!text-red-600`} title="Delete" aria-label={`Delete ${c.name}`}>
                    <FiTrash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
