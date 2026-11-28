import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiLogOut, FiMail } from "react-icons/fi";
import Logo from "../ui/Logo";
import { initials, avatarColor } from "../contacts/utils";

// The login token is a JWT carrying { user: { id, username, email } }; read it for the menu (no extra request).
function readToken() {
  try {
    const b64 = localStorage.getItem("token").split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = new TextDecoder().decode(Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0)));
    return JSON.parse(json).user;
  } catch {
    return null;
  }
}

export default function Navbar() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const user = readToken();
  const name = user?.username || "My account";

  // Close the menu on an outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => !menuRef.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <nav className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4">
        <Link to="/dashboard" className="flex items-center gap-2.5" aria-label="MyContacts home">
          <Logo className="h-9 w-9" />
          <span className="text-lg font-bold tracking-tight text-slate-900">
            My<span className="text-blue-600">Contacts</span>
          </span>
        </Link>

        <div ref={menuRef} className="relative">
          <button
            onClick={() => setOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-label={`Account menu for ${name}`}
            title={name}
            className={`grid h-9 w-9 place-items-center rounded-full text-sm font-semibold text-white ring-offset-2 transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${avatarColor(name)} ${open ? "ring-2 ring-slate-300" : "hover:ring-2 hover:ring-slate-200"}`}
          >
            {initials(name)}
          </button>

          {open && (
            <div role="menu" className="animate-fade-in absolute right-0 mt-2 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
              <div className="flex items-center gap-3 border-b border-slate-100 p-4">
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-base font-semibold text-white ${avatarColor(name)}`} aria-hidden>
                  {initials(name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">{name}</p>
                  {user?.email && (
                    <p className="flex items-center gap-1.5 truncate text-sm text-slate-500">
                      <FiMail className="h-3.5 w-3.5 shrink-0" /> {user.email}
                    </p>
                  )}
                </div>
              </div>
              <button
                role="menuitem"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 border-t border-slate-100 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <FiLogOut className="h-4 w-4" /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
