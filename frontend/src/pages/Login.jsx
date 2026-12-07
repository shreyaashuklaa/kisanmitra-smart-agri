import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Sprout } from "lucide-react";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/Toast";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
      showToast("Welcome back!");
      navigate("/");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-cream">
      <div className="lg:col-span-5 flex flex-col justify-center px-6 sm:px-12 py-10">
        <div className="max-w-md w-full mx-auto">
          <Logo />
          <h1 className="font-serif text-3xl font-bold text-soil mt-8">
            Sign in to your farm desk
          </h1>
          <p className="text-soil-muted text-sm mt-1.5">
            Check crop health, plan seasonal sowing, and connect with mandi buyers.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label className="block text-sm font-medium text-soil mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ramesh@agri.in"
                className="w-full px-3.5 py-2.5 rounded-xl border border-soil-border bg-surface text-soil focus:border-leaf"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-soil mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-soil-border bg-surface text-soil focus:border-leaf"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 bg-leaf hover:bg-leaf-dark text-cream font-semibold py-3 rounded-xl transition-colors disabled:opacity-60"
            >
              <span>{submitting ? "Signing in..." : "Sign in"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 p-4 rounded-xl bg-oat border border-soil-border">
            <p className="text-xs font-semibold uppercase tracking-wider text-soil-muted mb-2">
              Quick Demo Accounts
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillDemo("ramesh@agri.in", "farmer123")}
                className="text-xs px-3 py-1.5 rounded-lg bg-surface border border-soil-border hover:border-leaf text-soil font-medium"
              >
                Farmer (Ramesh, MP)
              </button>
              <button
                type="button"
                onClick={() => fillDemo("vikram@mandibuyer.in", "buyer123")}
                className="text-xs px-3 py-1.5 rounded-lg bg-surface border border-soil-border hover:border-leaf text-soil font-medium"
              >
                Buyer (Vikram, Pune)
              </button>
            </div>
          </div>

          <p className="text-sm text-soil-muted mt-6">
            New to KisanMitra?{" "}
            <Link to="/register" className="text-leaf font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>

      <div className="hidden lg:block lg:col-span-7 relative overflow-hidden bg-leaf-dark">
        <img
          src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=80"
          alt="Green Indian farmland at sunrise"
          className="w-full h-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-soil/80 via-soil/20 to-transparent" />
        <div className="absolute bottom-10 left-10 right-10 text-cream max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-turmeric text-soil text-xs font-semibold mb-3">
            <Sprout className="w-3.5 h-3.5" />
            <span>Built for Indian Kisan & Mandi Buyers</span>
          </div>
          <h2 className="font-serif text-3xl font-bold text-cream leading-snug">
            Practical tools for every sowing season, from leaf check to mandi sale.
          </h2>
        </div>
      </div>
    </div>
  );
}
