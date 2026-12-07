import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/Toast";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "farmer",
    state: "Madhya Pradesh",
    district: "",
    preferred_lang: "en",
  });
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const update = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await register(form);
      showToast("Account created!");
      navigate("/");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4 py-10">
      <div className="max-w-lg w-full bg-surface border border-soil-border rounded-2xl p-6 sm:p-8 shadow-sm">
        <Logo />
        <h1 className="font-serif text-2xl font-bold text-soil mt-6">Create your account</h1>
        <p className="text-sm text-soil-muted mt-1">
          Join as a farmer to diagnose crops & sell produce, or as a buyer to source directly.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-soil mb-1">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                placeholder="Ramesh Patidar"
                className="w-full px-3.5 py-2.5 rounded-xl border border-soil-border bg-cream/40"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-soil mb-1">Role</label>
              <select
                value={form.role}
                onChange={(e) => update("role", e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-soil-border bg-cream/40"
              >
                <option value="farmer">Farmer</option>
                <option value="buyer">Mandi Buyer</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-soil mb-1">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                placeholder="you@example.in"
                className="w-full px-3.5 py-2.5 rounded-xl border border-soil-border bg-cream/40"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-soil mb-1">Phone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
                placeholder="9826012345"
                className="w-full px-3.5 py-2.5 rounded-xl border border-soil-border bg-cream/40"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-soil mb-1">State</label>
              <input
                type="text"
                value={form.state}
                onChange={(e) => update("state", e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-soil-border bg-cream/40"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-soil mb-1">District</label>
              <input
                type="text"
                value={form.district}
                onChange={(e) => update("district", e.target.value)}
                placeholder="Sehore"
                className="w-full px-3.5 py-2.5 rounded-xl border border-soil-border bg-cream/40"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-soil mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              placeholder="At least 6 characters"
              className="w-full px-3.5 py-2.5 rounded-xl border border-soil-border bg-cream/40"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-leaf hover:bg-leaf-dark text-cream font-semibold py-3 rounded-xl transition-colors"
          >
            {submitting ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="text-sm text-soil-muted mt-5 text-center">
          Already registered?{" "}
          <Link to="/login" className="text-leaf font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
