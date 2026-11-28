import toast from "react-hot-toast";
import { FiStar, FiEdit2, FiTrash2, FiMail, FiPhone, FiCopy, FiMapPin, FiBriefcase, FiGift, FiGlobe, FiLinkedin, FiClock, FiCheck } from "react-icons/fi";
import { daysToBirthday, initials, avatarColor, RELATIONSHIPS, timeAgo, needsCatchUp, daysSince, toUrl } from "./utils";

const copy = async (text, what) => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${what} copied`);
  } catch {
    toast.error("Couldn't copy");
  }
};

function birthdayLabel(days) {
  if (days === 0) return "Birthday today 🎉";
  if (days === 1) return "Birthday tomorrow";
  return `Birthday in ${days} days`;
}

// One contact row: avatar, details with tap-to-call / tap-to-email, tags, and actions.
export default function ContactCard({ contact: c, onEdit, onDelete, onToggleFavorite, onContacted, onTagClick }) {
  const days = daysToBirthday(c.birthday);
  const place = [c.city, c.state, c.country].filter(Boolean).join(", ");
  const work = [c.jobTitle, c.company].filter(Boolean).join(" @ ");
  const rel = RELATIONSHIPS[c.relationship];
  const stale = needsCatchUp(c);

  return (
    <li className="flex items-start gap-3 p-4 transition-colors hover:bg-slate-50 sm:gap-4">
      <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-base sm:h-12 sm:w-12 sm:text-lg font-semibold text-white ${avatarColor(c.name)}`} aria-hidden>
        {initials(c.name)}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-lg font-semibold text-slate-900">{c.name}</h3>
          {rel && <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${rel.color}`}>{rel.label}</span>}
          {days !== null && days <= 30 && (
            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${days <= 7 ? "bg-pink-100 text-pink-700" : "bg-slate-100 text-slate-600"}`}>
              <FiGift className="h-3 w-3" /> {birthdayLabel(days)}
            </span>
          )}
        </div>
        {work && (
          <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-600">
            <FiBriefcase className="h-3.5 w-3.5 shrink-0" /> {work}
          </p>
        )}

        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <span className="group inline-flex items-center gap-1.5">
            <FiMail className="h-3.5 w-3.5 text-slate-400" />
            <a href={`mailto:${c.email}`} className="text-blue-600 hover:underline">
              {c.email}
            </a>
            <button onClick={() => copy(c.email, "Email")} className="text-slate-400 hover:text-slate-700" title="Copy email" aria-label="Copy email">
              <FiCopy className="h-3.5 w-3.5" />
            </button>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FiPhone className="h-3.5 w-3.5 text-slate-400" />
            <a href={`tel:${c.phone}`} className="text-blue-600 hover:underline">
              {c.phone}
            </a>
            <button onClick={() => copy(c.phone, "Phone")} className="text-slate-400 hover:text-slate-700" title="Copy phone" aria-label="Copy phone">
              <FiCopy className="h-3.5 w-3.5" />
            </button>
          </span>
          {c.altPhone && (
            <span className="inline-flex items-center gap-1.5">
              <FiPhone className="h-3.5 w-3.5 text-slate-400" />
              <a href={`tel:${c.altPhone}`} className="text-blue-600 hover:underline">
                {c.altPhone}
              </a>
              <span className="text-xs text-slate-400">(other)</span>
            </span>
          )}
          {c.website && (
            <a href={toUrl(c.website)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-blue-600 hover:underline">
              <FiGlobe className="h-3.5 w-3.5 text-slate-400" /> {c.website.replace(/^https?:\/\//i, "").replace(/\/$/, "")}
            </a>
          )}
          {c.linkedin && (
            <a href={toUrl(c.linkedin)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-blue-600 hover:underline">
              <FiLinkedin className="h-3.5 w-3.5 text-slate-400" /> LinkedIn
            </a>
          )}
          {place && (
            <span className="inline-flex items-center gap-1.5 text-slate-600">
              <FiMapPin className="h-3.5 w-3.5 text-slate-400" /> {place}
            </span>
          )}
        </div>

        {c.tags?.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {c.tags.map((t) => (
              <button
                key={t}
                onClick={() => onTagClick(t)}
                className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 hover:bg-blue-100"
                title={`Show only “${t}”`}
              >
                #{t}
              </button>
            ))}
          </div>
        )}
        {c.notes && <p className="mt-2 text-sm italic text-slate-500">{c.notes}</p>}

        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          <span className={`inline-flex items-center gap-1 ${stale ? "font-medium text-orange-600" : "text-slate-500"}`}>
            <FiClock className="h-3 w-3" /> Last contacted: {timeAgo(c.lastContacted)}
            {stale && " · time to catch up"}
          </span>
          {daysSince(c.lastContacted) !== 0 && (
            <button onClick={() => onContacted(c)} className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-2 py-0.5 font-medium text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700">
              <FiCheck className="h-3 w-3" /> Contacted today
            </button>
          )}
        </div>
      </div>

      <div className="-mr-2 -mt-1 flex shrink-0 flex-col items-center sm:mr-0 sm:mt-0 sm:flex-row sm:gap-1">
        <button
          onClick={() => onToggleFavorite(c)}
          className={`rounded-lg p-2 hover:bg-amber-50 ${c.isFavorite ? "text-amber-500" : "text-slate-400"}`}
          title={c.isFavorite ? "Remove from favorites" : "Add to favorites"}
          aria-label={c.isFavorite ? "Remove from favorites" : "Add to favorites"}
          aria-pressed={c.isFavorite}
        >
          <FiStar className="h-5 w-5" fill={c.isFavorite ? "currentColor" : "none"} />
        </button>
        <button onClick={() => onEdit(c)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800" title="Edit" aria-label="Edit">
          <FiEdit2 className="h-5 w-5" />
        </button>
        <button onClick={() => onDelete(c)} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" title="Delete" aria-label="Delete">
          <FiTrash2 className="h-5 w-5" />
        </button>
      </div>
    </li>
  );
}
