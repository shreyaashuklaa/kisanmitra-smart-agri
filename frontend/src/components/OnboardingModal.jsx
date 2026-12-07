import { useState } from "react";
import { useTranslation } from "react-i18next";
import { LANGUAGES } from "../i18n";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "./ui/Toast";

export default function OnboardingModal({ onClose }) {
  const { user, setUser } = useAuth();
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const [name, setName] = useState(user?.name || "");
  const [district, setDistrict] = useState(user?.district || "");
  const [crops, setCrops] = useState(user?.crops || "Wheat, Soybean");
  const [saving, setSaving] = useState(false);

  const selectLang = (code) => {
    i18n.changeLanguage(code);
    localStorage.setItem("agri_lang", code);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiRequest("/auth/profile", {
        method: "PUT",
        body: JSON.stringify({
          name,
          district,
          crops,
          preferred_lang: i18n.language,
        }),
      });
      setUser?.(res.user);
      localStorage.setItem("agri_onboarded", "1");
      showToast("Saved!");
      onClose();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <form
        onSubmit={handleSave}
        className="bg-surface border border-soil-border rounded-2xl max-w-md w-full p-6 space-y-5"
      >
        <h2 className="font-serif text-2xl font-bold text-soil">{t("onboarding.welcome")}</h2>

        <div>
          <p className="text-sm font-medium text-soil mb-2">{t("onboarding.chooseLang")}</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => selectLang(l.code)}
                className={`py-3 px-3 rounded-xl border text-sm font-semibold btn-tap ${
                  i18n.language === l.code
                    ? "bg-leaf text-cream border-leaf"
                    : "bg-oat text-soil border-soil-border"
                }`}
              >
                {l.native}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-soil mb-1">
            {t("onboarding.yourName")}
          </label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-3 rounded-xl border border-soil-border bg-cream"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-soil mb-1">
            {t("onboarding.district")}
          </label>
          <input
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            placeholder="Sehore"
            className="w-full px-3.5 py-3 rounded-xl border border-soil-border bg-cream"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-soil mb-1">
            {t("onboarding.mainCrops")}
          </label>
          <input
            value={crops}
            onChange={(e) => setCrops(e.target.value)}
            className="w-full px-3.5 py-3 rounded-xl border border-soil-border bg-cream"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full btn-tap rounded-xl bg-leaf text-cream font-semibold hover:bg-leaf-dark"
        >
          {t("onboarding.saveContinue")}
        </button>
      </form>
    </div>
  );
}
