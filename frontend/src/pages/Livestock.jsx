import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Stethoscope, Info, Volume2, Share2 } from "lucide-react";
import { apiRequest } from "../services/api";
import { useToast } from "../components/ui/Toast";
import { isTTSSupported, speakText } from "../utils/speech";

const SYMPTOM_OPTIONS = [
  { id: "high_fever", label: "High fever" },
  { id: "mouth_blisters", label: "Mouth / tongue blisters" },
  { id: "excessive_salivation", label: "Excessive salivation" },
  { id: "lameness_hoof_lesions", label: "Lameness or hoof lesions" },
  { id: "udder_swelling", label: "Udder swelling / heat" },
  { id: "clotted_milk", label: "Clotted or watery milk" },
  { id: "skin_nodules", label: "Firm skin nodules" },
  { id: "nasal_discharge", label: "Nasal discharge" },
  { id: "bloated_abdomen", label: "Bloated left abdomen" },
  { id: "loss_of_appetite", label: "Loss of appetite" },
  { id: "diarrhea", label: "Watery diarrhea" },
  { id: "labored_breathing", label: "Labored breathing" },
];

export default function Livestock() {
  const { t, i18n } = useTranslation();
  const [animalType, setAnimalType] = useState("Cattle");
  const [selected, setSelected] = useState([]);
  const [image, setImage] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const { showToast } = useToast();

  const toggleSymptom = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selected.length === 0) {
      showToast("Please select at least one symptom.", "error");
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("animal_type", animalType);
      formData.append("symptoms", JSON.stringify(selected));
      if (image) formData.append("image", image);

      const res = await apiRequest("/livestock/diagnose", {
        method: "POST",
        body: formData,
      });
      setResult(res);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const shareWhatsApp = (d) => {
    const msg = encodeURIComponent(
      `${t("app.name")} (${animalType}): ${d.predicted_condition} (${d.confidence}%)\n${d.advice}`
    );
    window.open(`https://wa.me/?text=${msg}`, "_blank");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-soil">{t("livestock.title")}</h1>
        <p className="text-sm text-soil-muted mt-1">{t("livestock.subtitle")}</p>
      </div>

      <div className="p-4 rounded-xl bg-oat border border-soil-border flex items-start gap-2.5 text-sm text-soil-muted">
        <Info className="w-4 h-4 text-leaf mt-0.5 shrink-0" />
        <span>{t("livestock.modelNote")}</span>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-surface border border-soil-border rounded-2xl p-6 space-y-5"
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-soil mb-1">
                {t("livestock.animalType")}
              </label>
              <select
                value={animalType}
                onChange={(e) => setAnimalType(e.target.value)}
                className="w-full px-3.5 py-3 rounded-xl border border-soil-border bg-cream text-soil"
              >
                <option>Cattle</option>
                <option>Buffalo</option>
                <option>Goat</option>
                <option>Sheep</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-soil mb-1">
                {t("livestock.optionalPhoto")}
              </label>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => setImage(e.target.files?.[0] || null)}
                className="w-full text-sm text-soil-muted file:mr-3 file:py-2.5 file:px-3 file:rounded-lg file:border-0 file:bg-oat file:text-soil file:font-medium"
              />
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-soil mb-2.5">{t("livestock.symptoms")}</p>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {SYMPTOM_OPTIONS.map((s) => {
                const active = selected.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleSymptom(s.id)}
                    className={`text-left px-3.5 py-3 rounded-xl border text-sm font-medium btn-tap ${
                      active
                        ? "bg-leaf-light border-leaf text-leaf-dark"
                        : "bg-cream border-soil-border text-soil hover:bg-oat"
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full btn-tap flex items-center justify-center gap-2 bg-leaf hover:bg-leaf-dark text-cream font-semibold rounded-xl"
          >
            <Stethoscope className="w-5 h-5" />
            <span>{submitting ? t("livestock.checking") : t("livestock.runCheck")}</span>
          </button>
        </form>

        <div className="lg:col-span-5">
          {result ? (
            <div className="bg-surface border border-soil-border rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-xl font-bold text-soil">
                  {result.diagnosis.predicted_condition}
                </h2>
                <span className="px-3 py-1 rounded-full bg-turmeric-light text-turmeric-dark text-sm font-semibold">
                  {result.diagnosis.confidence}%
                </span>
              </div>
              <p className="text-sm text-soil leading-relaxed">{result.diagnosis.advice}</p>
              <div className="flex flex-wrap gap-2 pt-2">
                {isTTSSupported() && (
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        `${result.diagnosis.predicted_condition}. ${result.diagnosis.advice}`,
                        i18n.language
                      )
                    }
                    className="px-4 py-2.5 rounded-xl bg-oat border border-soil-border text-sm font-semibold inline-flex items-center gap-2"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{t("app.readAloud")}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => shareWhatsApp(result.diagnosis)}
                  className="px-4 py-2.5 rounded-xl bg-leaf-light text-leaf-dark text-sm font-semibold inline-flex items-center gap-2"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{t("app.shareWhatsApp")}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-oat/50 border border-soil-border rounded-2xl p-6 text-sm text-soil-muted">
              {t("livestock.subtitle")}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
