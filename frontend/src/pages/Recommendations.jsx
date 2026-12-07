import { useState } from "react";
import { Sprout, IndianRupee } from "lucide-react";
import { apiRequest } from "../services/api";
import { useToast } from "../components/ui/Toast";

export default function Recommendations() {
  const [form, setForm] = useState({
    land_size_acres: "3",
    budget_inr: "45000",
    soil_type: "Black",
    water_availability: "Medium",
    state: "Madhya Pradesh",
    season: "Kharif",
  });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const { showToast } = useToast();

  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest("/recommend", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setResult(res.details);
      showToast("Crop plan generated!");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-soil">Crop & Budget Planner</h1>
        <p className="text-sm text-soil-muted mt-1">
          Hybrid rule-based + Scikit-learn RandomForest recommendation for your soil, water, and
          budget.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 bg-white border border-soil-border rounded-2xl p-6 space-y-4"
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-soil mb-1">
                Land Size (acres)
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                required
                value={form.land_size_acres}
                onChange={(e) => update("land_size_acres", e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-soil-border bg-cream/40"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-soil mb-1">Budget (₹ INR)</label>
              <input
                type="number"
                min="1000"
                required
                value={form.budget_inr}
                onChange={(e) => update("budget_inr", e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-soil-border bg-cream/40"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-soil mb-1">Soil Type</label>
              <select
                value={form.soil_type}
                onChange={(e) => update("soil_type", e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-soil-border bg-cream/40"
              >
                <option>Black</option>
                <option>Alluvial</option>
                <option>Red</option>
                <option>Sandy</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-soil mb-1">Water Availability</label>
              <select
                value={form.water_availability}
                onChange={(e) => update("water_availability", e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-soil-border bg-cream/40"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-soil mb-1">Season</label>
              <select
                value={form.season}
                onChange={(e) => update("season", e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-soil-border bg-cream/40"
              >
                <option>Kharif</option>
                <option>Rabi</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-soil mb-1">State</label>
              <input
                type="text"
                value={form.state}
                onChange={(e) => update("state", e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-soil-border bg-cream/40"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 bg-leaf hover:bg-leaf-dark text-cream font-semibold py-3 rounded-xl transition-colors"
          >
            <Sprout className="w-4 h-4" />
            <span>{submitting ? "Calculating..." : "Get Crop Plan"}</span>
          </button>
        </form>

        <div className="lg:col-span-6">
          {result ? (
            <div className="bg-white border border-soil-border rounded-2xl p-6 space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-leaf">
                  Top Recommended Crop
                </p>
                <h2 className="font-serif text-2xl font-bold text-soil mt-1">{result.top_crop}</h2>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-oat/70 border border-soil-border">
                  <p className="text-xs text-soil-muted">Est. Cost</p>
                  <p className="font-serif text-lg font-bold text-soil mt-0.5 flex items-center">
                    <IndianRupee className="w-4 h-4" />
                    {Number(result.estimated_cost).toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-oat/70 border border-soil-border">
                  <p className="text-xs text-soil-muted">Expected Yield</p>
                  <p className="font-serif text-sm font-bold text-soil mt-1">
                    {result.expected_yield}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-leaf-light border border-leaf/30">
                  <p className="text-xs text-leaf-dark">Est. Profit</p>
                  <p className="font-serif text-lg font-bold text-leaf-dark mt-0.5 flex items-center">
                    <IndianRupee className="w-4 h-4" />
                    {Number(result.expected_profit).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-soil-muted mb-2">
                  All Suitable Options
                </p>
                <div className="space-y-2">
                  {result.recommended_crops.map((c) => (
                    <div
                      key={c.crop}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-cream border border-soil-border text-sm"
                    >
                      <span className="font-semibold text-soil">{c.crop}</span>
                      <span className="text-xs font-semibold text-leaf">
                        {c.suitability_pct}% match
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-oat/50 border border-soil-border rounded-2xl p-6 text-sm text-soil-muted">
              Enter your land size, budget, soil, and water availability to see ranked crop options
              with cost and profit estimates.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
