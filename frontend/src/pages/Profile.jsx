import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Save, MapPin } from "lucide-react";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/Toast";
import { LANGUAGES } from "../i18n";
import { translateState, translateDistrict } from "../i18n/states";

const CROP_CHIPS = ["Wheat", "Paddy", "Soybean", "Cotton", "Mustard", "Chickpea", "Sugarcane", "Maize", "Tomato"];

export default function Profile() {
  const { user, setUser } = useAuth();
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const [statesMap, setStatesMap] = useState({});
  const [form, setForm] = useState({
    name: user?.name || "",
    state: user?.state || "Madhya Pradesh",
    district: user?.district || "",
    village: user?.village || "",
    crops: user?.crops || "Wheat, Soybean",
    preferred_lang: user?.preferred_lang || i18n.language,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest("/recommend/states")
      .then((res) => setStatesMap(res.states || {}))
      .catch(() => {});
  }, []);

  const stateNames = Object.keys(statesMap).sort();
  const districts = statesMap[form.state]?.districts || [];

  const toggleCrop = (crop) => {
    const list = form.crops
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const next = list.includes(crop) ? list.filter((c) => c !== crop) : [...list, crop];
    setForm({ ...form, crops: next.join(", ") });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiRequest("/auth/profile", {
        method: "PUT",
        body: JSON.stringify(form),
      });
      setUser?.(res.user);
      i18n.changeLanguage(form.preferred_lang);
      localStorage.setItem("agri_lang", form.preferred_lang);
      showToast("Profile updated!");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const initials = (form.name || "K")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Profile Summary Header */}
      <div className="bg-surface border border-soil-border rounded-2xl p-6 flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-leaf text-cream font-serif text-2xl font-bold flex items-center justify-center shrink-0">
          {initials}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="font-serif text-2xl font-bold text-soil truncate">
              {form.name || t("nav.profile")}
            </h1>
            <span className="text-xs font-semibold uppercase px-2.5 py-0.5 rounded-full bg-turmeric-light text-turmeric-dark">
              {user?.role || "farmer"}
            </span>
          </div>
          <p className="text-sm text-soil-muted flex items-center gap-1 mt-0.5">
            <MapPin className="w-4 h-4 text-leaf shrink-0" />
            <span>
              {form.district ? `${form.district}, ` : ""}
              {form.state}
            </span>
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-surface border border-soil-border rounded-2xl p-6 space-y-5"
      >
        <div>
          <label className="block text-sm font-medium text-soil mb-1">
            {t("onboarding.yourName")}
          </label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3.5 py-3 rounded-xl border border-soil-border bg-cream text-soil"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-soil mb-1">
              {t("recommend.state")}
            </label>
            <select
              value={form.state}
              onChange={(e) => {
                const st = e.target.value;
                const firstDist = statesMap[st]?.districts?.[0] || "";
                setForm({ ...form, state: st, district: firstDist });
              }}
              className="w-full px-3.5 py-3 rounded-xl border border-soil-border bg-cream text-soil"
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
              onChange={(e) => setForm({ ...form, district: e.target.value })}
              className="w-full px-3.5 py-3 rounded-xl border border-soil-border bg-cream text-soil"
            >
              {districts.length === 0 && <option value={form.district}>{form.district}</option>}
              {districts.map((d) => (
                <option key={d} value={d}>
                  {translateDistrict(d, i18n.language)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-soil mb-1.5">
            {t("onboarding.mainCrops")}
          </label>
          <div className="flex flex-wrap gap-2 mb-2.5">
            {CROP_CHIPS.map((c) => {
              const active = form.crops
                .split(",")
                .map((x) => x.trim())
                .includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleCrop(c)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                    active
                      ? "bg-leaf text-cream border-leaf"
                      : "bg-oat text-soil border-soil-border"
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
          <input
            value={form.crops}
            onChange={(e) => setForm({ ...form, crops: e.target.value })}
            className="w-full px-3.5 py-3 rounded-xl border border-soil-border bg-cream text-soil"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-soil mb-1">
            {t("onboarding.chooseLang")}
          </label>
          <select
            value={form.preferred_lang}
            onChange={(e) => setForm({ ...form, preferred_lang: e.target.value })}
            className="w-full px-3.5 py-3 rounded-xl border border-soil-border bg-cream text-soil"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.native}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full btn-tap rounded-xl bg-leaf text-cream font-semibold inline-flex items-center justify-center gap-2 hover:bg-leaf-dark"
        >
          <Save className="w-4 h-4" />
          <span>{t("onboarding.saveContinue")}</span>
        </button>
      </form>
    </div>
  );
}
