import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiCheck } from "react-icons/fi";
import { API } from "../../api";
import AuthLayout, { authInput, PasswordInput } from "./AuthLayout";

const MIN_LENGTH = 8; // the API rejects anything shorter

const RULES = [
  { label: `At least ${MIN_LENGTH} characters`, test: (p) => p.length >= MIN_LENGTH },
  { label: "Upper and lower case letters", test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { label: "A number", test: (p) => /\d/.test(p) },
  { label: "A symbol (!@#…)", test: (p) => /[^A-Za-z0-9]/.test(p) },
];
const LEVELS = [
  { label: "Too short", bar: "bg-slate-200", text: "text-slate-500" },
  { label: "Weak", bar: "bg-red-500", text: "text-red-600" },
  { label: "Fair", bar: "bg-amber-500", text: "text-amber-600" },
  { label: "Good", bar: "bg-blue-500", text: "text-blue-600" },
  { label: "Strong", bar: "bg-emerald-500", text: "text-emerald-600" },
];

function Field({ label, error, children }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium text-slate-700">{label}</span>
      {children}
      {error && <span className="mt-1.5 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

// Sign-up page: creates the account, then signs straight in and opens the dashboard.
function Register() {
  const [form, setForm] = useState({ username: "", email: "", password: "", confirm: "" });
  const [show, setShow] = useState(false);
  const [tried, setTried] = useState(false); // show field errors only after the first submit
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const bind = (k) => ({ name: k, value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });

  const passed = RULES.map((r) => r.test(form.password));
  const level = passed[0] ? passed.filter(Boolean).length : 0;
  const errors = {
    username: form.username.trim().length < 2 && "Please enter your name.",
    email: !/^\S+@\S+\.\S+$/.test(form.email.trim()) && "Please enter a valid email address.",
    password: !passed[0] && `Use at least ${MIN_LENGTH} characters.`,
    confirm: form.confirm !== form.password && "Passwords don't match.",
  };
  const fieldError = (k) => tried && errors[k];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTried(true);
    if (Object.values(errors).some(Boolean)) return;
    setBusy(true);
    const creds = { email: form.email.trim(), password: form.password };
    try {
      await API.post("/users/register", { ...creds, username: form.username.trim() });
    } catch (err) {
      setBusy(false);
      return toast.error(err.response?.data?.msg || "Couldn't create your account. Please try again.");
    }
    try {
      const { data } = await API.post("/users/login", creds);
      localStorage.setItem("token", data.accessToken);
      toast.success(`Welcome, ${form.username.trim().split(" ")[0]}!`);
      navigate("/dashboard");
    } catch {
      // Account exists but the automatic sign-in failed: let them log in by hand.
      toast.success("Account created. Please log in.");
      navigate("/");
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="It's free and takes less than a minute."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/" className="font-medium text-blue-600 hover:text-blue-800">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Field label="Full name" error={fieldError("username")}>
          <input className={authInput} autoComplete="name" autoFocus placeholder="e.g. Priya Shah" aria-invalid={!!fieldError("username")} {...bind("username")} />
        </Field>
        <Field label="Email" error={fieldError("email")}>
          <input type="email" className={authInput} autoComplete="email" placeholder="you@example.com" aria-invalid={!!fieldError("email")} {...bind("email")} />
        </Field>
        <Field label="Password" error={fieldError("password")}>
          <PasswordInput show={show} onToggle={() => setShow(!show)} autoComplete="new-password" aria-invalid={!!fieldError("password")} aria-describedby="pw-rules" {...bind("password")} />
        </Field>

        {form.password && (
          <div id="pw-rules" className="-mt-1 space-y-2">
            <div className="flex items-center gap-3">
              <div className="grid flex-1 grid-cols-4 gap-1">
                {[1, 2, 3, 4].map((n) => (
                  <span key={n} className={`h-1.5 rounded-full ${n <= level ? LEVELS[level].bar : "bg-slate-200"}`} />
                ))}
              </div>
              <span className={`w-16 text-right text-xs font-medium ${LEVELS[level].text}`}>{LEVELS[level].label}</span>
            </div>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
              {RULES.map((r, i) => (
                <li key={r.label} className={`flex items-center gap-1.5 ${passed[i] ? "text-emerald-600" : "text-slate-400"}`}>
                  <FiCheck className="h-3.5 w-3.5 shrink-0" /> {r.label}
                </li>
              ))}
            </ul>
          </div>
        )}

        <Field label="Confirm password" error={fieldError("confirm")}>
          <PasswordInput show={show} onToggle={() => setShow(!show)} autoComplete="new-password" aria-invalid={!!fieldError("confirm")} {...bind("confirm")} />
        </Field>

        <button type="submit" disabled={busy} className="w-full rounded-lg bg-blue-600 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-60">
          {busy ? "Creating account…" : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
}

export default Register;
