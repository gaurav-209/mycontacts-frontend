import { Link } from "react-router-dom";
import { FiFilter, FiGift, FiClock, FiDownload } from "react-icons/fi";
import Logo from "../ui/Logo";

const FEATURES = [
  { icon: FiFilter, text: "Search and filter by relationship, company, city or tag" },
  { icon: FiGift, text: "See whose birthday is coming up" },
  { icon: FiClock, text: "Know who you haven't talked to in a while" },
  { icon: FiDownload, text: "Export your contacts to CSV any time" },
];

export const authInput =
  "w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";

// Shared frame for the login and sign-up pages: brand panel on the left (desktop), the form on the right.
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-blue-600 to-blue-800 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10" />
        <div aria-hidden className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-white/5" />

        <Link to="/" className="relative flex items-center gap-3">
          <Logo className="h-10 w-10 rounded-xl ring-2 ring-white/30" />
          <span className="text-xl font-bold tracking-tight">MyContacts</span>
        </Link>

        <div className="relative max-w-md">
          <h2 className="text-4xl font-bold leading-tight">Every contact, organised and easy to find.</h2>
          <ul className="mt-8 space-y-4">
            {FEATURES.map((f) => (
              <li key={f.text} className="flex items-center gap-3 text-blue-50">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/15">
                  <f.icon className="h-4 w-4" />
                </span>
                {f.text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-blue-200">Your contacts are private to your account.</p>
      </aside>

      <main className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
            <Logo className="h-9 w-9" />
            <span className="text-lg font-bold tracking-tight text-slate-900">
              My<span className="text-blue-600">Contacts</span>
            </span>
          </Link>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
          {subtitle && <p className="mt-2 text-slate-500">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <p className="mt-6 text-center text-sm text-slate-500">{footer}</p>}
        </div>
      </main>
    </div>
  );
}

// Password input with a show/hide toggle.
export function PasswordInput({ show, onToggle, ...props }) {
  return (
    <div className="relative">
      <input type={show ? "text" : "password"} className={`${authInput} pr-16`} {...props} />
      <button type="button" onClick={onToggle} className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs font-medium text-slate-500 hover:text-slate-800">
        {show ? "Hide" : "Show"}
      </button>
    </div>
  );
}
