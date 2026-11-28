import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiPlus, FiSearch, FiDownload, FiX, FiTrash2 } from "react-icons/fi";
import { API } from "../api";
import Modal from "../components/ui/customModal";
import Navbar from "../components/layout/Navbar";
import ContactCard from "../components/contacts/ContactCard";
import ContactForm from "../components/contacts/ContactForm";
import ContactTable from "../components/contacts/ContactTable";
import InsightsPanel from "../components/contacts/InsightsPanel";
import { demoContacts, DEMO_TAG } from "../components/contacts/demoContacts";
import { daysToBirthday, uniqueValues, SORTS, downloadCsv, RELATIONSHIPS, needsCatchUp } from "../components/contacts/utils";

const NO_FILTERS = { search: "", view: "all", relationship: "", company: "", city: "", tag: "", sort: "name-asc" };
const VIEWS = { all: "All", favorites: "Favorites", birthdays: "Birthdays", catchup: "Catch up" };
const select = "min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none";

// ponytail: filtering runs in the browser on the full list; move it to the API (query params) if lists reach thousands.
function Dashboard() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [editing, setEditing] = useState(null); // null = closed, {} = new contact, contact = editing it
  const [saving, setSaving] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);
  const [viewing, setViewing] = useState(null); // id of the contact open in the details popup
  const set = (patch) => setFilters((f) => ({ ...f, ...patch }));
  const navigate = useNavigate();

  const fetchContacts = async () => {
    try {
      const { data } = await API.get("/contacts");
      setContacts(data.contacts);
    } catch (err) {
      // Expired or invalid login: back to the sign-in page instead of an empty dashboard.
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        toast.error("Your session expired. Please log in again.");
        return navigate("/");
      }
      toast.error(err.response ? "Failed to load contacts" : "Can't reach the server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const options = useMemo(
    () => ({
      companies: uniqueValues(contacts, (c) => c.company),
      cities: uniqueValues(contacts, (c) => c.city),
      tags: uniqueValues(contacts, (c) => c.tags),
    }),
    [contacts],
  );

  const stats = useMemo(
    () => ({
      total: contacts.length,
      favorites: contacts.filter((c) => c.isFavorite).length,
      catchup: contacts.filter(needsCatchUp).length,
      birthdays: contacts.filter((c) => (daysToBirthday(c.birthday) ?? 99) <= 30).length,
    }),
    [contacts],
  );

  const shown = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const qDigits = q.replace(/\D/g, "");
    return contacts
      .filter((c) => {
        if (q) {
          const text = [c.name, c.email, c.company, c.website, RELATIONSHIPS[c.relationship]?.label, c.jobTitle, c.city, c.country, c.notes, ...(c.tags || [])].some((v) => v?.toLowerCase().includes(q));
          const phone = qDigits.length >= 3 && [c.phone, c.altPhone].some((p) => p?.replace(/\D/g, "").includes(qDigits));
          if (!text && !phone) return false;
        }
        if (filters.view === "favorites" && !c.isFavorite) return false;
        if (filters.view === "birthdays" && (daysToBirthday(c.birthday) ?? 99) > 30) return false;
        if (filters.view === "catchup" && !needsCatchUp(c)) return false;
        if (filters.relationship && c.relationship !== filters.relationship) return false;
        if (filters.company && c.company?.trim() !== filters.company) return false;
        if (filters.city && c.city?.trim() !== filters.city) return false;
        if (filters.tag && !c.tags?.includes(filters.tag)) return false;
        return true;
      })
      .sort(SORTS[filters.sort].fn);
  }, [contacts, filters]);


  const save = async (data) => {
    setSaving(true);
    try {
      if (editing._id) {
        await API.put(`/contacts/${editing._id}`, data);
        toast.success("Contact updated");
      } else {
        await API.post("/contacts", data);
        toast.success("Contact added");
      }
      setEditing(null);
      fetchContacts();
    } catch (err) {
      toast.error(err.response?.data?.msg || "Error saving contact");
    } finally {
      setSaving(false);
    }
  };

  const demoCount = contacts.filter((c) => c.tags?.includes(DEMO_TAG)).length;

  // Sample data for trying the filters: adds ~24 contacts tagged "demo", or removes them again.
  const addDemo = async () => {
    setDemoBusy(true);
    const results = await Promise.allSettled(demoContacts.map((c) => API.post("/contacts", c)));
    const ok = results.filter((r) => r.status === "fulfilled").length;
    if (ok) toast.success(`Added ${ok} demo contacts`);
    else toast.error("Couldn't add demo contacts");
    await fetchContacts();
    setDemoBusy(false);
  };

  const removeDemo = async () => {
    if (!window.confirm(`Remove all ${demoCount} demo contacts? Your own contacts stay.`)) return;
    setDemoBusy(true);
    await Promise.allSettled(contacts.filter((c) => c.tags?.includes(DEMO_TAG)).map((c) => API.delete(`/contacts/${c._id}`)));
    toast.success("Demo contacts removed");
    setFilters(NO_FILTERS);
    await fetchContacts();
    setDemoBusy(false);
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete ${c.name}? This can't be undone.`)) return;
    try {
      await API.delete(`/contacts/${c._id}`);
      setContacts((list) => list.filter((x) => x._id !== c._id));
      toast.success("Contact deleted");
    } catch {
      toast.error("Failed to delete contact");
    }
  };

  // Small one-field changes (star, "contacted today") show straight away and are undone if the server says no.
  const quickUpdate = async (c, patch) => {
    const apply = (values) => setContacts((list) => list.map((x) => (x._id === c._id ? { ...x, ...values } : x)));
    const before = Object.fromEntries(Object.keys(patch).map((k) => [k, c[k]]));
    apply(patch);
    try {
      await API.put(`/contacts/${c._id}`, patch);
    } catch {
      apply(before);
      toast.error("Failed to update contact");
    }
  };

  const viewingContact = contacts.find((c) => c._id === viewing);
  const clearFilters = () => setFilters({ ...NO_FILTERS, sort: filters.sort });
  const actions = {
    onEdit: (x) => {
      setViewing(null);
      setEditing(x);
    },
    onDelete: async (x) => {
      await remove(x);
      setViewing(null);
    },
    onToggleFavorite: (x) => quickUpdate(x, { isFavorite: !x.isFavorite }),
    onContacted: (x) => quickUpdate(x, { lastContacted: new Date().toISOString() }),
    onTagClick: (tag) => {
      setViewing(null);
      set({ tag });
    },
  };

  // Active filters, shown as removable chips above the results.
  const chips = [
    filters.view !== "all" && { label: VIEWS[filters.view], clear: { view: "all" } },
    filters.relationship && { label: RELATIONSHIPS[filters.relationship].label, clear: { relationship: "" } },
    filters.company && { label: filters.company, clear: { company: "" } },
    filters.city && { label: filters.city, clear: { city: "" } },
    filters.tag && { label: `#${filters.tag}`, clear: { tag: "" } },
    filters.search.trim() && { label: `"${filters.search.trim()}"`, clear: { search: "" } },
  ].filter(Boolean);

  return (
    // Desktop: exactly one screen tall; the left panel and the results scroll on their own. Phones: one normal scrolling page.
    <div className="flex flex-col lg:h-screen">
      <Navbar />
      <div className="mx-auto grid w-full max-w-[1600px] flex-1 gap-4 p-4 lg:min-h-0 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="lg:-mr-2 lg:overflow-y-auto lg:pr-2" aria-label="Overview">
          <InsightsPanel
            contacts={contacts}
            stats={stats}
            loading={loading}
            filters={filters}
            set={set}
            onOpen={(c) => setViewing(c._id)}
            demo={{ count: demoCount, total: demoContacts.length, busy: demoBusy, add: addDemo, remove: removeDemo }}
          />
        </aside>

        <section aria-label="Contacts" className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:min-h-0">
          {/* Title + actions */}
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Contacts</h2>
              <p className="text-sm text-slate-500">{loading ? "Loading…" : `Showing ${shown.length} of ${contacts.length}`}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              {!loading && demoCount > 0 && (
                <button
                  onClick={removeDemo}
                  disabled={demoBusy}
                  className="rounded-lg border border-dashed border-slate-300 p-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-50 lg:hidden"
                  title="Remove demo contacts"
                  aria-label="Remove demo contacts"
                >
                  <FiTrash2 />
                </button>
              )}
              <button
                onClick={() => downloadCsv(shown)}
                disabled={shown.length === 0}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                title="Download the contacts shown as a CSV file"
                aria-label="Export CSV"
              >
                <FiDownload /> <span className="hidden sm:inline">Export</span>
              </button>
              <button onClick={() => setEditing({})} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 sm:px-4">
                <FiPlus /> Add<span className="hidden sm:inline"> contact</span>
              </button>
            </div>
          </div>

          {/* Search, views, filters */}
          <div className="space-y-3 border-b border-slate-200 px-4 py-3">
            <div className="flex flex-col gap-2 md:flex-row">
              <div className="relative flex-1">
                <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={filters.search}
                  onChange={(e) => set({ search: e.target.value })}
                  placeholder="Search name, email, phone, company, notes or tag…"
                  className="w-full rounded-lg border border-slate-300 py-2 pl-10 pr-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  aria-label="Search contacts"
                />
              </div>
              <div className="flex rounded-lg bg-slate-100 p-1" role="group" aria-label="Show">
                {Object.entries(VIEWS).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => set({ view: key })}
                    aria-pressed={filters.view === key}
                    className={`flex-1 whitespace-nowrap rounded-md px-2.5 py-1 text-sm font-medium md:flex-none ${filters.view === key ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              <select value={filters.relationship} onChange={(e) => set({ relationship: e.target.value })} className={select} aria-label="Relationship">
                <option value="">All relationships</option>
                {Object.entries(RELATIONSHIPS).map(([key, { label }]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
              {options.companies.length > 0 && (
                <select value={filters.company} onChange={(e) => set({ company: e.target.value })} className={select} aria-label="Company">
                  <option value="">All companies</option>
                  {options.companies.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              )}
              {options.cities.length > 0 && (
                <select value={filters.city} onChange={(e) => set({ city: e.target.value })} className={select} aria-label="City">
                  <option value="">All cities</option>
                  {options.cities.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              )}
              {options.tags.length > 0 && (
                <select value={filters.tag} onChange={(e) => set({ tag: e.target.value })} className={select} aria-label="Tag">
                  <option value="">All tags</option>
                  {options.tags.map((v) => (
                    <option key={v} value={v}>
                      #{v}
                    </option>
                  ))}
                </select>
              )}
              <select value={filters.sort} onChange={(e) => set({ sort: e.target.value })} className={`${select} sm:ml-auto`} aria-label="Sort by">
                {Object.entries(SORTS).map(([key, { label }]) => (
                  <option key={key} value={key}>
                    Sort: {label}
                  </option>
                ))}
              </select>
            </div>

            {chips.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {chips.map(({ label, clear }) => (
                  <button
                    key={label}
                    onClick={() => set(clear)}
                    className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100"
                    aria-label={`Remove filter ${label}`}
                  >
                    {label} <FiX className="h-3 w-3" />
                  </button>
                ))}
                <button onClick={clearFilters} className="ml-1 text-xs font-medium text-slate-500 hover:text-slate-800">
                  Clear all
                </button>
              </div>
            )}
          </div>

          {/* Results: table on desktop, cards on phones */}
          <div className="lg:min-h-0 lg:flex-1 lg:overflow-auto">
            {loading ? (
              <ul className="divide-y divide-slate-100" aria-busy="true">
                {[0, 1, 2, 3, 4].map((i) => (
                  <li key={i} className="flex animate-pulse items-center gap-4 px-4 py-3">
                    <div className="h-9 w-9 rounded-full bg-slate-200" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3.5 w-1/4 rounded bg-slate-200" />
                      <div className="h-3 w-1/3 rounded bg-slate-100" />
                    </div>
                  </li>
                ))}
              </ul>
            ) : contacts.length === 0 ? (
              <div className="px-4 py-16 text-center">
                <p className="text-slate-600">No contacts yet.</p>
                <button onClick={() => setEditing({})} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
                  <FiPlus /> Add your first contact
                </button>
                <p className="mt-3 text-sm text-slate-500">
                  or{" "}
                  <button onClick={addDemo} disabled={demoBusy} className="font-medium text-blue-600 hover:text-blue-800">
                    load {demoContacts.length} demo contacts
                  </button>{" "}
                  to try the filters
                </p>
              </div>
            ) : shown.length === 0 ? (
              <div className="px-4 py-16 text-center">
                <p className="text-slate-600">No contacts match these filters.</p>
                <button onClick={clearFilters} className="mt-2 text-sm font-medium text-blue-600 hover:text-blue-800">
                  Clear filters
                </button>
              </div>
            ) : (
              <>
                <div className="hidden lg:block">
                  <ContactTable contacts={shown} sort={filters.sort} onSort={(sort) => set({ sort })} onOpen={(c) => setViewing(c._id)} {...actions} />
                </div>
                <ul className="divide-y divide-slate-100 lg:hidden">
                  {shown.map((c) => (
                    <ContactCard key={c._id} contact={c} {...actions} />
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>
      </div>

      <Modal isOpen={!!viewingContact} onClose={() => setViewing(null)} title="Contact details" width="max-w-2xl">
        {viewingContact && (
          <ul className="-mx-4 -mb-2">
            <ContactCard contact={viewingContact} {...actions} />
          </ul>
        )}
      </Modal>

      <Modal isOpen={editing !== null} onClose={() => setEditing(null)} title={editing?._id ? "Edit contact" : "Add contact"} width="max-w-2xl">
        {editing !== null && (
          <ContactForm key={editing._id || "new"} contact={editing._id ? editing : null} tagSuggestions={options.tags} saving={saving} onSubmit={save} onCancel={() => setEditing(null)} />
        )}
      </Modal>
    </div>
  );
}

export default Dashboard;
