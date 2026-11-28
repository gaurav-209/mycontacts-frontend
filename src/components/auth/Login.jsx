import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { API } from "../../api";
import AuthLayout, { authInput, PasswordInput } from "./AuthLayout";

const DEMO = { email: "demo@gmail.com", password: "demo@123" };

function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const bind = (k) => ({ name: k, value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await API.post("/users/login", { ...form, email: form.email.trim() });
      localStorage.setItem("token", data.accessToken);
      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.msg || (err.response ? "Login failed" : "Can't reach the server. Please try again."));
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to manage your contacts."
      footer={
        <>
          New here?{" "}
          <Link to="/signup" className="font-medium text-blue-600 hover:text-blue-800">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium text-slate-700">Email</span>
          <input type="email" required autoFocus autoComplete="email" placeholder="you@example.com" className={authInput} {...bind("email")} />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium text-slate-700">Password</span>
          <PasswordInput show={show} onToggle={() => setShow(!show)} required autoComplete="current-password" {...bind("password")} />
        </label>
        <button type="submit" disabled={busy} className="w-full rounded-lg bg-blue-600 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-60">
          {busy ? "Logging in…" : "Log in"}
        </button>
      </form>

      <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm">
        <p className="font-medium text-slate-700">Just looking around?</p>
        <p className="mt-1 text-slate-500">
          Demo account: <span className="font-mono text-slate-700">{DEMO.email}</span> / <span className="font-mono text-slate-700">{DEMO.password}</span>
        </p>
        <button type="button" onClick={() => setForm(DEMO)} className="mt-2 font-medium text-blue-600 hover:text-blue-800">
          Fill in demo details
        </button>
      </div>
    </AuthLayout>
  );
}

export default Login;
