import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Upload, Leaf, AlertCircle, BarChart3, Volume2, Share2 } from "lucide-react";
import { apiRequest, UPLOADS_BASE } from "../services/api";
import { useToast } from "../components/ui/Toast";
import { isTTSSupported, speakText } from "../utils/speech";

function compressImage(file, maxWidth = 1024) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => resolve(new File([blob], file.name, { type: "image/jpeg" })),
        "image/jpeg",
        0.82
      );
    };
    img.onerror = () => resolve(file);
    img.src = URL.createObjectURL(file);
  });
}

export default function CropDisease() {
  const { t, i18n } = useTranslation();
  const [cropType, setCropType] = useState("Tomato");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [modelError, setModelError] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [history, setHistory] = useState([]);
  const { showToast } = useToast();

  useEffect(() => {
    apiRequest("/disease/metrics")
      .then((res) => {
        if (res.status === "ok") setMetrics(res.metrics);
      })
      .catch(() => {});
    apiRequest("/disease/history")
      .then((res) => setHistory(res.history || []))
      .catch(() => {});
  }, []);

  const handleFileChange = async (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    const compressed = await compressImage(selected);
    setFile(compressed);
    setPreview(URL.createObjectURL(compressed));
    setResult(null);
    setModelError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      showToast(t("disease.tapUpload"), "error");
      return;
    }
    setSubmitting(true);
    setModelError(null);
    try {
      const formData = new FormData();
      formData.append("crop_type", cropType);
      formData.append("image", file);
      const res = await apiRequest("/disease/predict", {
        method: "POST",
        body: formData,
      });
      setResult({ ...res.diagnosis, annotated_image_path: res.annotated_image_path });
      setHistory((prev) => [res.diagnosis, ...prev]);
    } catch (err) {
      if (err.data?.status === "model_missing") {
        setModelError(err.message);
      } else {
        showToast(err.message, "error");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const shareWhatsApp = (d) => {
    const msg = encodeURIComponent(
      `${t("app.name")}: ${d.predicted_disease} (${d.confidence}%)\n${t("disease.medicineSpray")}: ${d.treatment}\n${t("disease.howToPrevent")}: ${d.prevention}`
    );
    window.open(`https://wa.me/?text=${msg}`, "_blank");
  };

  return (
    <div className="space-y-7">
      <div>
        <h1 className="font-serif text-3xl font-bold text-soil">{t("disease.title")}</h1>
        <p className="text-sm text-soil-muted mt-1">{t("disease.subtitle")}</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 bg-surface border border-soil-border rounded-2xl p-6 space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-soil mb-1">
              {t("disease.selectCrop")}
            </label>
            <select
              value={cropType}
              onChange={(e) => setCropType(e.target.value)}
              className="w-full px-3.5 py-3 rounded-xl border border-soil-border bg-cream text-soil"
            >
              <option>Tomato</option>
              <option>Potato</option>
              <option>Pepper / Chilli</option>
              <option>Wheat</option>
              <option>Cotton</option>
            </select>
          </div>

          <label className="block border-2 border-dashed border-soil-border hover:border-leaf rounded-2xl p-6 text-center cursor-pointer bg-cream/60">
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            {preview ? (
              <div className="relative inline-block">
                <img
                  src={preview}
                  alt="Selected leaf"
                  className="max-h-56 mx-auto rounded-xl object-contain"
                />
                {submitting && (
                  <div className="absolute inset-x-0 top-0 h-1 bg-turmeric shadow-md animate-scan rounded-full" />
                )}
              </div>
            ) : (
              <div className="py-6">
                <Upload className="w-8 h-8 text-leaf mx-auto mb-2" />
                <p className="text-sm font-semibold text-soil">{t("disease.tapUpload")}</p>
                <p className="text-xs text-soil-muted mt-1">{t("disease.uploadHint")}</p>
              </div>
            )}
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full btn-tap flex items-center justify-center gap-2 bg-leaf hover:bg-leaf-dark text-cream font-semibold rounded-xl disabled:opacity-60"
          >
            <Leaf className="w-5 h-5" />
            <span>{submitting ? t("disease.analyzing") : t("disease.analyzeBtn")}</span>
          </button>

          {modelError && (
            <div className="p-4 rounded-xl bg-turmeric-light border border-turmeric/40 text-sm text-soil flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-turmeric-dark shrink-0 mt-0.5" />
              <p className="text-soil-muted">{modelError}</p>
            </div>
          )}
        </form>

        <div className="lg:col-span-6 space-y-5">
          {result && (
            <div className="bg-surface border border-soil-border rounded-2xl p-6 space-y-4">
              {result.confidence < 60 ? (
                <div className="p-4 rounded-xl bg-turmeric-light text-soil text-sm font-medium">
                  {t("disease.lowConfidence")}
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-serif text-2xl font-bold text-soil">
                      {result.predicted_disease}
                    </h2>
                    <span className="px-3 py-1 rounded-full bg-leaf-light text-leaf-dark text-sm font-semibold">
                      {result.confidence}%
                    </span>
                  </div>
                  {result.annotated_image_path && (
                    <img
                      src={`${UPLOADS_BASE}${result.annotated_image_path}`}
                      alt="Detected leaf lesions"
                      className="w-full max-h-60 object-contain rounded-xl border border-soil-border bg-cream"
                    />
                  )}

                  <div className="space-y-3 text-sm">
                    <div className="p-3.5 rounded-xl bg-oat/70 border border-soil-border">
                      <p className="text-xs font-bold uppercase text-soil-muted">
                        1. {t("disease.whatToDoNow")}
                      </p>
                      <p className="text-soil mt-1">Isolate affected leaves and avoid overhead watering.</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-oat/70 border border-soil-border">
                      <p className="text-xs font-bold uppercase text-soil-muted">
                        2. {t("disease.medicineSpray")}
                      </p>
                      <p className="text-soil mt-1">{result.treatment}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-oat/70 border border-soil-border">
                      <p className="text-xs font-bold uppercase text-soil-muted">
                        3. {t("disease.howToPrevent")}
                      </p>
                      <p className="text-soil mt-1">{result.prevention}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    {isTTSSupported() && (
                      <button
                        type="button"
                        onClick={() =>
                          speakText(
                            `${result.predicted_disease}. ${result.treatment}. ${result.prevention}`,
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
                      onClick={() => shareWhatsApp(result)}
                      className="px-4 py-2.5 rounded-xl bg-leaf-light text-leaf-dark text-sm font-semibold inline-flex items-center gap-2"
                    >
                      <Share2 className="w-4 h-4" />
                      <span>{t("app.shareWhatsApp")}</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          <div className="bg-oat/60 border border-soil-border rounded-2xl p-6">
            <h2 className="font-serif text-lg font-semibold text-soil flex items-center gap-2 mb-3">
              <BarChart3 className="w-5 h-5 text-leaf" />
              <span>{t("disease.metricsTitle")}</span>
            </h2>
            {metrics ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="bg-surface p-3 rounded-xl border border-soil-border">
                  <p className="text-xs text-soil-muted">Accuracy</p>
                  <p className="font-serif text-xl font-bold text-soil">
                    {(metrics.accuracy * 100).toFixed(1)}%
                  </p>
                </div>
                <div className="bg-surface p-3 rounded-xl border border-soil-border">
                  <p className="text-xs text-soil-muted">Precision</p>
                  <p className="font-serif text-xl font-bold text-soil">
                    {(metrics.precision_macro * 100).toFixed(1)}%
                  </p>
                </div>
                <div className="bg-surface p-3 rounded-xl border border-soil-border">
                  <p className="text-xs text-soil-muted">Recall</p>
                  <p className="font-serif text-xl font-bold text-soil">
                    {(metrics.recall_macro * 100).toFixed(1)}%
                  </p>
                </div>
                <div className="bg-surface p-3 rounded-xl border border-soil-border">
                  <p className="text-xs text-soil-muted">F1</p>
                  <p className="font-serif text-xl font-bold text-soil">
                    {(metrics.f1_macro * 100).toFixed(1)}%
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-soil-muted">
                Train MobileNetV2 on PlantVillage via{" "}
                <code className="text-xs bg-surface px-1.5 py-0.5 rounded">
                  train_crop_disease.py
                </code>{" "}
                or <code className="text-xs bg-surface px-1.5 py-0.5 rounded">Crop_Disease_Colab.ipynb</code>.
              </p>
            )}
          </div>
        </div>
      </div>

      {history.length > 0 && (
        <div className="bg-surface border border-soil-border rounded-2xl p-6">
          <h2 className="font-serif text-lg font-semibold text-soil mb-3">
            {t("disease.pastChecks")}
          </h2>
          <div className="divide-y divide-soil-border">
            {history.map((item) => (
              <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-soil">{item.predicted_disease}</p>
                  <p className="text-xs text-soil-muted">{item.treatment}</p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-leaf-light text-leaf-dark shrink-0">
                  {item.confidence}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
