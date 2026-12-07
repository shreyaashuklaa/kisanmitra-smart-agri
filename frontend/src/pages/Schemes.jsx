import { useEffect, useState } from "react";
import { Search, ExternalLink, Landmark } from "lucide-react";
import { apiRequest } from "../services/api";
import EmptyState from "../components/ui/EmptyState";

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
  const [schemes, setSchemes] = useState([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("All");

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-soil">Government Schemes</h1>
        <p className="text-sm text-soil-muted mt-1">
          Central government agricultural subsidies, insurance, credit, and livestock programs.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchSchemes();
          }}
          className="flex-1 flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-soil-muted absolute left-3.5 top-3.5" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search PM-KISAN, KCC, insurance, solar pump..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-soil-border bg-white"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-oat border border-soil-border text-sm font-medium"
          >
            Search
          </button>
        </form>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {SCHEME_CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap border ${
              category === c
                ? "bg-leaf text-cream border-leaf"
                : "bg-white text-soil-muted border-soil-border hover:bg-oat"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {schemes.length === 0 ? (
        <EmptyState
          icon={Landmark}
          title="No schemes found"
          description="Try another keyword or reset the category filter."
        />
      ) : (
        <div className="space-y-4">
          {schemes.map((s) => (
            <div key={s.id} className="bg-white border border-soil-border rounded-2xl p-6 space-y-3">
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
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-oat text-soil text-xs font-semibold hover:bg-leaf hover:text-cream transition-colors"
                >
                  <span>Official Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="grid md:grid-cols-3 gap-4 pt-2 border-t border-soil-border text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-soil-muted">
                    Benefits
                  </p>
                  <p className="text-soil mt-1">{s.benefits}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-soil-muted">
                    Eligibility
                  </p>
                  <p className="text-soil mt-1">{s.eligibility}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-soil-muted">
                    How to Apply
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
