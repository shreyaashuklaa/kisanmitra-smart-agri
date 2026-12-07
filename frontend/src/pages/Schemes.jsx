import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Search, ExternalLink, Landmark, CheckCircle2, Mic } from "lucide-react";
import { apiRequest } from "../services/api";
import EmptyState from "../components/ui/EmptyState";
import { isSpeechRecognitionSupported, startListening } from "../utils/speech";

const SCHEME_CATEGORIES = [
  "All",
  "Income Support",
  "Crop Insurance",
  "Credit & Loans",
  "Soil & Inputs",
  "Market & Mandi",
  "Irrigation",
  "Livestock",
];

export default function Schemes() {
  const { t, i18n } = useTranslation();
  const [schemes, setSchemes] = useState([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("All");
  const [showChecker, setShowChecker] = useState(false);
  const [hasLand, setHasLand] = useState(true);
  const [hasAadhaar, setHasAadhaar] = useState(true);
  const [hasLivestock, setHasLivestock] = useState(false);

  const fetchSchemes = () => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category !== "All") params.set("category", category);
    apiRequest(`/schemes?${params.toString()}`)
      .then((res) => setSchemes(res.schemes || []))
      .catch(() => {});
  };

  useEffect(() => {
    fetchSchemes();
  }, [category]);

  const eligibleMatches = [];
  if (hasLand && hasAadhaar) eligibleMatches.push("PM-KISAN", "PMFBY", "Soil Health Card", "KCC");
  if (hasLivestock) eligibleMatches.push("National Livestock Mission (NLM)", "Rashtriya Gokul Mission");

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-bold text-soil">{t("schemes.title")}</h1>
          <p className="text-sm text-soil-muted mt-1">{t("schemes.subtitle")}</p>
        </div>
        <button
          onClick={() => setShowChecker((v) => !v)}
          className="btn-tap px-4 rounded-xl bg-turmeric text-soil text-sm font-semibold inline-flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{t("schemes.eligibilityChecker")}</span>
        </button>
      </div>

      {showChecker && (
        <div className="bg-surface border border-soil-border rounded-2xl p-5 space-y-3">
          <p className="font-serif text-lg font-bold text-soil">{t("schemes.eligibilityChecker")}</p>
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={hasLand} onChange={(e) => setHasLand(e.target.checked)} />
              <span>Cultivable land / tenant farmer</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={hasAadhaar} onChange={(e) => setHasAadhaar(e.target.checked)} />
              <span>Aadhaar & bank account</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={hasLivestock} onChange={(e) => setHasLivestock(e.target.checked)} />
              <span>Cattle / Goat / Dairy</span>
            </label>
          </div>
          <p className="text-sm text-leaf-dark font-semibold">
            Likely eligible for: {eligibleMatches.length ? eligibleMatches.join(", ") : "Select options above"}
          </p>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          fetchSchemes();
        }}
        className="flex gap-2"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-soil-muted absolute left-3.5 top-4" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("schemes.searchPlaceholder")}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-soil-border bg-surface text-soil"
          />
        </div>
        {isSpeechRecognitionSupported() && (
          <button
            type="button"
            onClick={() => startListening({ lang: i18n.language, onResult: setQ })}
            className="px-3.5 rounded-xl border border-soil-border bg-surface text-soil"
            aria-label={t("app.voiceInput")}
          >
            <Mic className="w-5 h-5" />
          </button>
        )}
        <button
          type="submit"
          className="px-4 py-3 rounded-xl bg-oat border border-soil-border text-sm font-medium"
        >
          {t("marketplace.searchBtn")}
        </button>
      </form>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {SCHEME_CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap border ${
              category === c
                ? "bg-leaf text-cream border-leaf"
                : "bg-surface text-soil-muted border-soil-border"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {schemes.length === 0 ? (
        <EmptyState icon={Landmark} title="No schemes found" description="Try another keyword." />
      ) : (
        <div className="space-y-4">
          {schemes.map((s) => (
            <div key={s.id} className="bg-surface border border-soil-border rounded-2xl p-6 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-turmeric-light text-turmeric-dark">
                    {s.category}
                  </span>
                  <h2 className="font-serif text-xl font-bold text-soil mt-1.5">
                    {s.short_name} — {s.name}
                  </h2>
                  <p className="text-xs text-soil-muted">{s.ministry}</p>
                </div>
                <a
                  href={s.official_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-oat text-soil text-xs font-semibold hover:bg-leaf hover:text-cream"
                >
                  <span>{t("schemes.officialPortal")}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="grid md:grid-cols-3 gap-4 pt-2 border-t border-soil-border text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-soil-muted">
                    {t("schemes.benefits")}
                  </p>
                  <p className="text-soil mt-1">{s.benefits}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-soil-muted">
                    {t("schemes.eligibility")}
                  </p>
                  <p className="text-soil mt-1">{s.eligibility}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-soil-muted">
                    {t("schemes.howToApply")}
                  </p>
                  <p className="text-soil mt-1">{s.how_to_apply}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
