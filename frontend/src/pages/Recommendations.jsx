import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Sprout, Volume2, MessageSquare, AlertTriangle } from "lucide-react";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/Toast";
import { isTTSSupported, speakText } from "../utils/speech";
import { translateState, translateDistrict } from "../i18n/states";

const SOILS = [
  { value: "Black", hint: "Holds moisture well (cotton/soybean)" },
  { value: "Alluvial", hint: "Fertile river-plain soil (wheat/paddy)" },
  { value: "Red", hint: "Well-drained, suits millets & groundnut" },
  { value: "Laterite", hint: "Coastal/hill soil (coconut/spices)" },
  { value: "Sandy", hint: "Light, dries fast (bajra/mustard)" },
  { value: "Loamy", hint: "Balanced mix, suits most crops" },
  { value: "Clayey", hint: "Heavy, holds water (paddy)" },
  { value: "Desert", hint: "Very dry (bajra/guar)" },
  { value: "Mountain", hint: "Cool hill soil (apple/peas)" },
];

export default function Recommendations() {
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [statesMap, setStatesMap] = useState({});
  const [form, setForm] = useState({
    land_size_acres: "3",
    budget_inr: "45000",
    soil_type: "Black",
    water_availability: "Medium",
    state: user?.state || "Madhya Pradesh",
    district: user?.district || "",
    season: "Auto",
  });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    apiRequest("/recommend/states")
      .then((res) => setStatesMap(res.states || {}))
      .catch(() => {});
  }, []);

  const stateNames = Object.keys(statesMap).sort();
  const districts = statesMap[form.state]?.districts || [];
  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleStateChange = (newState) => {
    const dists = statesMap[newState]?.districts || [];
    setForm((p) => ({ ...p, state: newState, district: dists[0] || "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest("/recommend", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setResult(res.details);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const top = result?.recommended_crops?.[0];
  const maxProfit = Math.max(
    1,
    ...(result?.recommended_crops || []).map((c) => Math.max(0, c.profit_best))
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-soil">{t("recommend.title")}</h1>
        <p className="text-sm text-soil-muted mt-1">{t("recommend.subtitle")}</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-surface border border-soil-border rounded-2xl p-6 space-y-4"
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-soil mb-1">
                {t("recommend.state")}
              </label>
              <select
                value={form.state}
                onChange={(e) => handleStateChange(e.target.value)}
                className="w-full px-3 py-3 rounded-xl border border-soil-border bg-cream text-soil text-sm"
              >
                {stateNames.length === 0 && <option value={form.state}>{form.state}</option>}
                {stateNames.map((s) => (
                  <option key={s} value={s}>
                    {translateState(s, i18n.language)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-soil mb-1">
                {t("onboarding.district")}
              </label>
              <select
                value={form.district}
                onChange={(e) => update("district", e.target.value)}
                className="w-full px-3 py-3 rounded-xl border border-soil-border bg-cream text-soil text-sm"
              >
                {districts.length === 0 && <option value="">All Districts</option>}
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {translateDistrict(d, i18n.language)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-soil mb-1">
                {t("recommend.landSize")}
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                required
                value={form.land_size_acres}
                onChange={(e) => update("land_size_acres", e.target.value)}
                className="w-full px-3.5 py-3 rounded-xl border border-soil-border bg-cream text-soil"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-soil mb-1">
                {t("recommend.budget")}
              </label>
              <input
                type="number"
                min="1000"
                required
                value={form.budget_inr}
                onChange={(e) => update("budget_inr", e.target.value)}
                className="w-full px-3.5 py-3 rounded-xl border border-soil-border bg-cream text-soil"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-soil mb-1">
              {t("recommend.soilType")}
            </label>
            <select
              value={form.soil_type}
              onChange={(e) => update("soil_type", e.target.value)}
              className="w-full px-3.5 py-3 rounded-xl border border-soil-border bg-cream text-soil text-sm"
            >
              {SOILS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.value} — {s.hint}
                </option>
              ))}
            </select>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-soil mb-1">
                {t("recommend.water")}
              </label>
              <select
                value={form.water_availability}
                onChange={(e) => update("water_availability", e.target.value)}
                className="w-full px-3.5 py-3 rounded-xl border border-soil-border bg-cream text-soil"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-soil mb-1">
                {t("recommend.season")}
              </label>
              <select
                value={form.season}
                onChange={(e) => update("season", e.target.value)}
                className="w-full px-3.5 py-3 rounded-xl border border-soil-border bg-cream text-soil"
              >
                <option value="Auto">Auto-detect</option>
                <option value="Kharif">Kharif (Monsoon)</option>
                <option value="Rabi">Rabi (Winter)</option>
                <option value="Zaid">Zaid (Summer)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full btn-tap flex items-center justify-center gap-2 bg-leaf hover:bg-leaf-dark text-cream font-semibold rounded-xl"
          >
            <Sprout className="w-5 h-5" />
            <span>{submitting ? t("recommend.calculating") : t("recommend.getPlan")}</span>
          </button>
        </form>

        <div className="lg:col-span-7 space-y-5">
          {result && top ? (
            <>
              <div className="bg-surface border border-soil-border rounded-2xl p-6 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-leaf">
                      {result.state} ({result.zone}) • {result.season}
                    </p>
                    <h2 className="font-serif text-2xl font-bold text-soil mt-1">
                      {top.crop}{" "}
                      <span className="text-base font-semibold text-leaf">
                        ({top.suitability_pct}%)
                      </span>
                    </h2>
                    <p className="text-xs text-soil-muted mt-0.5">{top.reason}</p>
                  </div>
                  {isTTSSupported() && (
                    <button
                      type="button"
                      onClick={() =>
                        speakText(
                          `${top.crop}. ${top.reason}. Expected yield ${top.yield_min} to ${top.yield_max} quintals.`,
                          i18n.language
                        )
                      }
                      className="p-2.5 rounded-xl bg-oat border border-soil-border text-soil"
                      aria-label={t("app.readAloud")}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {!top.fits_budget && (
                  <div className="p-3 rounded-xl bg-turmeric-light border border-turmeric/40 text-xs text-soil flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-turmeric-dark shrink-0" />
                    <span>
                      Needs ₹{Number(top.extra_budget_needed).toLocaleString("en-IN")} more than
                      your budget.
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div className="p-3 rounded-xl bg-oat/70 border border-soil-border">
                    <p className="text-xs text-soil-muted">{t("recommend.estCost")}</p>
                    <p className="font-serif text-base font-bold text-soil mt-0.5">
                      ₹{Number(top.estimated_cost).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-oat/70 border border-soil-border">
                    <p className="text-xs text-soil-muted">{t("recommend.expYield")}</p>
                    <p className="font-serif text-base font-bold text-soil mt-0.5">
                      {top.yield_min}–{top.yield_max} qtl
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-leaf-light border border-leaf/30">
                    <p className="text-xs text-leaf-dark">{t("recommend.expProfit")}</p>
                    <p className="font-serif text-base font-bold text-leaf-dark mt-0.5">
                      ₹{Number(top.profit_worst).toLocaleString("en-IN")}–₹
                      {Number(top.profit_best).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-soil-muted">
                  <strong>Risk:</strong> {top.risk_note}
                </p>

                <button
                  type="button"
                  onClick={() => navigate("/sahayak")}
                  className="px-4 py-2.5 rounded-xl bg-oat border border-soil-border text-xs font-semibold text-soil inline-flex items-center gap-2 hover:border-leaf"
                >
                  <MessageSquare className="w-4 h-4 text-leaf" />
                  <span>Ask Sahayak about this plan</span>
                </button>
              </div>

              {/* Top 5 Profit Comparison */}
              <div className="bg-surface border border-soil-border rounded-2xl p-6 space-y-3">
                <h3 className="font-serif text-lg font-bold text-soil">
                  Top 5 Crops — Profit Comparison
                </h3>
                <div className="space-y-3">
                  {result.recommended_crops.map((c) => (
                    <div key={c.crop} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-soil">
                        <span>
                          {c.crop} ({c.suitability_pct}%)
                          {c.is_estimated ? " • Estimated" : ""}
                        </span>
                        <span>
                          ₹{Number(c.profit_best).toLocaleString("en-IN")}
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-oat overflow-hidden">
                        <div
                          className="h-full bg-leaf rounded-full"
                          style={{
                            width: `${Math.max(8, (Math.max(0, c.profit_best) / maxProfit) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-soil-muted pt-2">
                  {t("recommend.assumptions")} Data updated: {result.data_updated}.
                </p>
              </div>
            </>
          ) : (
            <div className="bg-oat/50 border border-soil-border rounded-2xl p-6 text-sm text-soil-muted">
              {t("recommend.subtitle")}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
