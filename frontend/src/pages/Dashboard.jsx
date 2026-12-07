import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  CloudSun,
  Leaf,
  Stethoscope,
  Sprout,
  Store,
  Landmark,
  MessageSquare,
  AlertTriangle,
  TrendingUp,
  Calendar,
  Lightbulb,
} from "lucide-react";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { CardSkeleton } from "../components/ui/Skeleton";
import AnimatedNumber from "../components/ui/AnimatedNumber";
import OnboardingModal from "../components/OnboardingModal";
import { translateState, translateDistrict } from "../i18n/states";

export default function Dashboard() {
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statesMap, setStatesMap] = useState({});
  const [weatherState, setWeatherState] = useState(user?.state || "Madhya Pradesh");
  const [weatherDistrict, setWeatherDistrict] = useState(user?.district || "Sehore");
  const [showOnboarding, setShowOnboarding] = useState(
    () => !localStorage.getItem("agri_onboarded")
  );

  const loadDashboard = (cityOverride) => {
    const q = cityOverride ? `?city=${encodeURIComponent(cityOverride)}` : "";
    apiRequest(`/dashboard/summary${q}`)
      .then((res) => {
        setData(res);
        localStorage.setItem("agri_last_dashboard", JSON.stringify(res));
      })
      .catch(() => {
        const cached = localStorage.getItem("agri_last_dashboard");
        if (cached) setData(JSON.parse(cached));
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDashboard();
    apiRequest("/recommend/states")
      .then((res) => setStatesMap(res.states || {}))
      .catch(() => {});
  }, []);

  const hr = new Date().getHours();
  const greeting =
    hr < 12
      ? t("dashboard.goodMorning")
      : hr < 17
      ? t("dashboard.goodAfternoon")
      : t("dashboard.goodEvening");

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

  const SHORTCUTS = [
    { to: "/disease", label: t("dashboard.checkLeaf"), icon: Leaf, color: "bg-leaf-light text-leaf-dark" },
    { to: "/livestock", label: t("dashboard.checkAnimal"), icon: Stethoscope, color: "bg-turmeric-light text-turmeric-dark" },
    { to: "/recommend", label: t("dashboard.planCrop"), icon: Sprout, color: "bg-leaf-light text-leaf-dark" },
    { to: "/marketplace", label: t("dashboard.sellCrop"), icon: Store, color: "bg-turmeric-light text-turmeric-dark" },
    { to: "/schemes", label: t("nav.schemes"), icon: Landmark, color: "bg-oat text-soil" },
    { to: "/sahayak", label: t("dashboard.askSahayak"), icon: MessageSquare, color: "bg-leaf text-cream" },
  ];

  return (
    <div className="space-y-7">
      {showOnboarding && <OnboardingModal onClose={() => setShowOnboarding(false)} />}

      {/* Greeting */}
      <div>
        <p className="text-sm font-medium text-leaf">
          {user?.district ? `${user.district}, ${user.state || ""}` : user?.state || "India"}
        </p>
        <h1 className="font-serif text-3xl font-bold text-soil mt-0.5">
          {greeting}, {user?.name?.split(" ")[0] || "Kisan"}
        </h1>
      </div>

      {/* Hero Today For You Card with Time-of-Day Sky Tint & SVG Field Horizon */}
      <section className="relative overflow-hidden bg-surface border border-soil-border rounded-3xl p-6 sm:p-8 space-y-5 shadow-sm">
        <div
          className="absolute inset-0 pointer-events-none opacity-25"
          style={{
            background:
              hr < 11
                ? "linear-gradient(135deg, var(--color-turmeric-light), transparent 65%)"
                : hr < 17
                ? "linear-gradient(135deg, var(--color-leaf-light), transparent 65%)"
                : "linear-gradient(135deg, var(--bg-oat), transparent 70%)",
          }}
        />
        <svg
          className="absolute bottom-0 inset-x-0 w-full h-10 pointer-events-none opacity-15 text-leaf"
          viewBox="0 0 1200 60"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,40 C240,10 480,55 720,30 C960,5 1080,45 1200,25 L1200,60 L0,60 Z"
            fill="currentColor"
          />
        </svg>

        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-xl font-bold text-soil flex items-center gap-2">
            <CloudSun className="w-6 h-6 text-turmeric" />
            <span>{t("dashboard.todayForYou")}</span>
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadDashboard(`${weatherDistrict}, ${weatherState}`);
            }}
            className="flex flex-wrap items-center gap-2"
          >
            <select
              value={weatherState}
              onChange={(e) => {
                const st = e.target.value;
                setWeatherState(st);
                const firstDist = statesMap[st]?.districts?.[0] || "";
                setWeatherDistrict(firstDist);
              }}
              className="px-2.5 py-1.5 rounded-xl border border-soil-border bg-cream text-soil text-xs"
            >
              {Object.keys(statesMap)
                .sort()
                .map((s) => (
                  <option key={s} value={s}>
                    {translateState(s, i18n.language)}
                  </option>
                ))}
            </select>
            <select
              value={weatherDistrict}
              onChange={(e) => setWeatherDistrict(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-soil-border bg-cream text-soil text-xs"
            >
              {(statesMap[weatherState]?.districts || [weatherDistrict]).map((d) => (
                <option key={d} value={d}>
                  {translateDistrict(d, i18n.language)}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="px-3 py-1.5 rounded-xl bg-oat border border-soil-border text-xs font-semibold text-soil hover:border-leaf"
            >
              Update
            </button>
            {weather?.is_demo && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-turmeric-light text-turmeric-dark">
                {t("dashboard.demoWeather")}
              </span>
            )}
          </form>
        </div>

        {weather && (
          <>
            <div className="flex flex-wrap items-baseline gap-4">
              <span className="font-serif text-3xl font-bold text-soil">{weather.temp_c}°C</span>
              <span className="text-sm font-medium text-soil-muted">
                {weather.city} • {weather.condition} • {weather.humidity}% humidity
              </span>
            </div>

            {weather.climate_risk && (
              <div className="p-3.5 rounded-xl bg-turmeric-light border border-turmeric/30 flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-turmeric-dark shrink-0 mt-0.5" />
                <div className="text-sm">
                  <span className="font-semibold text-soil">
                    {t("dashboard.weatherWarning")} ({weather.climate_risk.level}):{" "}
                  </span>
                  <span className="text-soil-muted">{weather.climate_risk.note}</span>
                </div>
              </div>
            )}

            {weather.forecast?.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-soil-muted mb-2">
                  {t("dashboard.fiveDayForecast")}
                </p>
                <div className="grid grid-cols-5 gap-2">
                  {weather.forecast.map((f, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-oat/70 border border-soil-border text-center"
                    >
                      <p className="text-xs font-semibold text-soil-muted">{f.day}</p>
                      <p className="font-serif text-base font-bold text-soil mt-0.5">{f.temp_c}°</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* Big Icon Shortcuts */}
      <section>
        <h2 className="font-serif text-lg font-semibold text-soil mb-3">
          {t("dashboard.quickActions")}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {SHORTCUTS.map(({ to, label, icon: Icon, color }) => (
            <Link
              key={to}
              to={to}
              className="bg-surface border border-soil-border rounded-2xl p-4 flex flex-col items-center justify-center text-center gap-2.5 btn-tap card-interactive"
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <span className="text-sm font-semibold text-soil leading-tight">{label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Stats (clickable + count-up) */}
      <div className="grid grid-cols-3 gap-3">
        <Link to="/disease" className="bg-surface rounded-2xl p-4 border border-soil-border card-interactive block">
          <p className="text-xs text-soil-muted">{t("dashboard.leafChecksDone")}</p>
          <p className="font-serif text-2xl font-bold text-soil mt-1">
            <AnimatedNumber value={stats.total_diagnoses ?? 0} />
          </p>
        </Link>
        <Link to="/marketplace" className="bg-surface rounded-2xl p-4 border border-soil-border card-interactive block">
          <p className="text-xs text-soil-muted">{t("dashboard.cropsListed")}</p>
          <p className="font-serif text-2xl font-bold text-soil mt-1">
            <AnimatedNumber value={stats.active_listings ?? 0} />
          </p>
        </Link>
        <Link to="/marketplace" className="bg-surface rounded-2xl p-4 border border-soil-border card-interactive block">
          <p className="text-xs text-soil-muted">{t("dashboard.ordersWaiting")}</p>
          <p className="font-serif text-2xl font-bold text-turmeric-dark mt-1">
            <AnimatedNumber value={stats.pending_orders ?? 0} />
          </p>
        </Link>
      </div>

      {/* Mandi Prices & Scheme Deadlines + Seasonal Tip */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-surface border border-soil-border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-serif text-lg font-semibold text-soil flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-leaf" />
              <span>{t("dashboard.todayMandiPrices")}</span>
            </h2>
            <Link to="/marketplace" className="text-xs font-semibold text-leaf hover:underline">
              {t("nav.marketplace")}
            </Link>
          </div>
          <div className="divide-y divide-soil-border">
            {(data?.mandi_prices || []).map((m, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-soil">
                    {m.crop} ({m.variety})
                  </p>
                  <p className="text-xs text-soil-muted">{m.mandi}</p>
                </div>
                <div className="text-right">
                  <p className="font-serif text-base font-bold text-soil">
                    ₹{m.modal_price}/{m.unit}
                  </p>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      m.sell_hint === "good"
                        ? "bg-leaf-light text-leaf-dark"
                        : "bg-oat text-soil-muted"
                    }`}
                  >
                    {m.sell_hint === "good"
                      ? t("dashboard.goodTimeToSell")
                      : t("dashboard.holdStock")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="bg-surface border border-soil-border rounded-2xl p-5">
            <h2 className="font-serif text-lg font-semibold text-soil flex items-center gap-2 mb-3">
              <Calendar className="w-5 h-5 text-turmeric" />
              <span>{t("dashboard.schemeDeadlines")}</span>
            </h2>
            <ul className="space-y-2.5 text-sm">
              {(data?.scheme_deadlines || []).map((s, idx) => (
                <li key={idx} className="p-3 rounded-xl bg-oat/60 border border-soil-border">
                  <div className="flex justify-between font-semibold text-soil">
                    <span>{s.name}</span>
                    <span className="text-turmeric-dark">{s.deadline}</span>
                  </div>
                  <p className="text-xs text-soil-muted mt-0.5">{s.note}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-leaf-light border border-leaf/30 rounded-2xl p-5">
            <h2 className="font-serif text-base font-bold text-leaf-dark flex items-center gap-2 mb-1.5">
              <Lightbulb className="w-4 h-4" />
              <span>{t("dashboard.seasonalTip")}</span>
            </h2>
            <p className="text-sm text-soil">{t("dashboard.seasonalTipText")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
