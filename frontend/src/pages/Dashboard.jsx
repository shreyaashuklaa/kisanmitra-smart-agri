import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CloudSun,
  Leaf,
  Sprout,
  Store,
  AlertTriangle,
  Droplets,
  Wind,
  ArrowUpRight,
} from "lucide-react";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { CardSkeleton } from "../components/ui/Skeleton";

function getGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return "Good morning";
  if (hr < 17) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/dashboard/summary")
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-oat rounded w-64 animate-pulse" />
        <div className="grid md:grid-cols-3 gap-5">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  const weather = data?.weather;
  const stats = data?.stats || {};

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-leaf">
            {user?.district ? `${user.district}, ${user.state}` : user?.state || "India"}
          </p>
          <h1 className="font-serif text-3xl font-bold text-soil mt-0.5">
            {getGreeting()}, {user?.name?.split(" ")[0] || "Kisan"}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/disease"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-leaf text-cream text-sm font-semibold hover:bg-leaf-dark transition-colors"
          >
            <Leaf className="w-4 h-4" />
            <span>Check Leaf</span>
          </Link>
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-oat border border-soil-border text-soil text-sm font-semibold hover:bg-turmeric-light transition-colors"
          >
            <Store className="w-4 h-4" />
            <span>Mandi</span>
          </Link>
        </div>
      </div>

      {/* Asymmetric Top Row: Weather + Climate Risk (7 cols) & Farm Snapshot (5 cols) */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white border border-soil-border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-lg font-semibold text-soil flex items-center gap-2">
              <CloudSun className="w-5 h-5 text-turmeric" />
              <span>Local Weather & Climate Risk</span>
            </h2>
            {weather?.status === "ok" && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-leaf-light text-leaf-dark">
                {weather.city}
              </span>
            )}
          </div>

          {weather?.status === "ok" ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-baseline gap-6">
                <span className="font-serif text-4xl font-bold text-soil">
                  {weather.temp_c}°C
                </span>
                <span className="text-sm text-soil-muted font-medium">{weather.condition}</span>
                <div className="flex items-center gap-4 text-sm text-soil-muted ml-auto">
                  <span className="inline-flex items-center gap-1">
                    <Droplets className="w-4 h-4 text-leaf" /> {weather.humidity}%
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Wind className="w-4 h-4 text-leaf" /> {weather.wind_mps} m/s
                  </span>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-turmeric-light border border-turmeric/30 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-turmeric-dark mt-0.5 shrink-0" />
                <div className="text-sm">
                  <span className="font-semibold text-soil">
                    {weather.climate_risk.level} Risk:{" "}
                  </span>
                  <span className="text-soil-muted">{weather.climate_risk.note}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-oat/70 border border-soil-border text-sm text-soil-muted">
              {weather?.message || "Weather data unavailable."}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-oat/60 border border-soil-border rounded-2xl p-6 flex flex-col justify-between">
          <h2 className="font-serif text-lg font-semibold text-soil mb-4">Farm Snapshot</h2>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white rounded-xl p-3.5 border border-soil-border">
              <p className="text-xs text-soil-muted">Diagnoses</p>
              <p className="font-serif text-2xl font-bold text-soil mt-1">
                {stats.total_diagnoses ?? 0}
              </p>
            </div>
            <div className="bg-white rounded-xl p-3.5 border border-soil-border">
              <p className="text-xs text-soil-muted">Listings</p>
              <p className="font-serif text-2xl font-bold text-soil mt-1">
                {stats.active_listings ?? 0}
              </p>
            </div>
            <div className="bg-white rounded-xl p-3.5 border border-soil-border">
              <p className="text-xs text-soil-muted">Pending</p>
              <p className="font-serif text-2xl font-bold text-turmeric-dark mt-1">
                {stats.pending_orders ?? 0}
              </p>
            </div>
          </div>
          <Link
            to="/recommend"
            className="mt-4 inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-white border border-soil-border text-sm font-medium text-soil hover:border-leaf"
          >
            <span className="flex items-center gap-2">
              <Sprout className="w-4 h-4 text-leaf" /> Plan next season crop
            </span>
            <ArrowUpRight className="w-4 h-4 text-soil-muted" />
          </Link>
        </div>
      </div>

      {/* Bottom Row: Recent Diagnoses & Recommendations */}
      <div className="grid md:grid-cols-2 gap-5">
        <div className="bg-white border border-soil-border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-lg font-semibold text-soil">Recent Leaf Checks</h2>
            <Link to="/disease" className="text-xs font-semibold text-leaf hover:underline">
              View all
            </Link>
          </div>
          {data?.recent_diseases?.length ? (
            <ul className="divide-y divide-soil-border">
              {data.recent_diseases.map((d) => (
                <li key={d.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-soil">{d.predicted_disease}</p>
                    <p className="text-xs text-soil-muted">{d.crop_type || "Crop"}</p>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-leaf-light text-leaf-dark">
                    {d.confidence}%
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-soil-muted">No leaf diagnoses yet.</p>
          )}
        </div>

        <div className="bg-white border border-soil-border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-lg font-semibold text-soil">Recent Crop Plans</h2>
            <Link to="/recommend" className="text-xs font-semibold text-leaf hover:underline">
              New plan
            </Link>
          </div>
          {data?.recent_recommendations?.length ? (
            <ul className="divide-y divide-soil-border">
              {data.recent_recommendations.map((r) => (
                <li key={r.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-soil">
                      {r.season} • {r.soil_type} Soil ({r.land_size_acres} acres)
                    </p>
                    <p className="text-xs text-soil-muted">
                      Est. Profit: ₹{Number(r.expected_profit).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-soil-muted">{r.expected_yield}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-soil-muted">No crop recommendations saved yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
