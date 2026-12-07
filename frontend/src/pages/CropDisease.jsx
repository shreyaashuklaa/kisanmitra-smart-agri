import { useEffect, useState } from "react";
import { Upload, Leaf, AlertCircle, BarChart3 } from "lucide-react";
import { apiRequest } from "../services/api";
import { useToast } from "../components/ui/Toast";

export default function CropDisease() {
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

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setResult(null);
    setModelError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      showToast("Please select a leaf image first.", "error");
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
      setResult(res.diagnosis);
      setHistory((prev) => [res.diagnosis, ...prev]);
      showToast("Leaf analysis complete!");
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

  return (
    <div className="space-y-7">
      <div>
        <h1 className="font-serif text-3xl font-bold text-soil">Crop Disease Detection</h1>
        <p className="text-sm text-soil-muted mt-1">
          Upload a clear photo of an affected leaf. Images are preprocessed with OpenCV (224×224,
          Gaussian blur, RGB normalization) before MobileNetV2 inference.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 bg-white border border-soil-border rounded-2xl p-6 space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-soil mb-1">Crop</label>
            <select
              value={cropType}
              onChange={(e) => setCropType(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-soil-border bg-cream/40"
            >
              <option>Tomato</option>
              <option>Potato</option>
              <option>Pepper / Chilli</option>
              <option>Wheat</option>
              <option>Cotton</option>
            </select>
          </div>

          <label className="block border-2 border-dashed border-soil-border hover:border-leaf rounded-2xl p-6 text-center cursor-pointer bg-cream/40 transition-colors">
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            {preview ? (
              <img
                src={preview}
                alt="Selected leaf"
                className="max-h-56 mx-auto rounded-xl object-contain"
              />
            ) : (
              <div className="py-6">
                <Upload className="w-8 h-8 text-leaf mx-auto mb-2" />
                <p className="text-sm font-semibold text-soil">Tap to upload leaf photo</p>
                <p className="text-xs text-soil-muted mt-1">PNG, JPG, or WEBP up to 5 MB</p>
              </div>
            )}
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 bg-leaf hover:bg-leaf-dark text-cream font-semibold py-3 rounded-xl transition-colors disabled:opacity-60"
          >
            <Leaf className="w-4 h-4" />
            <span>{submitting ? "Analyzing leaf..." : "Analyze Leaf"}</span>
          </button>

          {modelError && (
            <div className="p-4 rounded-xl bg-turmeric-light border border-turmeric/40 text-sm text-soil flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-turmeric-dark shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Trained CNN weights not found</p>
                <p className="text-soil-muted mt-1">{modelError}</p>
              </div>
            </div>
          )}
        </form>

        <div className="lg:col-span-6 space-y-5">
          {result && (
            <div className="bg-white border border-soil-border rounded-2xl p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-bold text-soil">
                  {result.predicted_disease}
                </h2>
                <span className="px-3 py-1 rounded-full bg-leaf-light text-leaf-dark text-sm font-semibold">
                  {result.confidence}% confidence
                </span>
              </div>
              <div className="pt-2 border-t border-soil-border">
                <p className="text-xs font-semibold uppercase tracking-wider text-soil-muted">
                  Recommended Treatment
                </p>
                <p className="text-sm text-soil mt-1">{result.treatment}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-soil-muted">
                  Prevention
                </p>
                <p className="text-sm text-soil mt-1">{result.prevention}</p>
              </div>
            </div>
          )}

          <div className="bg-oat/60 border border-soil-border rounded-2xl p-6">
            <h2 className="font-serif text-lg font-semibold text-soil flex items-center gap-2 mb-3">
              <BarChart3 className="w-5 h-5 text-leaf" />
              <span>Model Evaluation Metrics</span>
            </h2>
            {metrics ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="bg-white p-3 rounded-xl border border-soil-border">
                  <p className="text-xs text-soil-muted">Accuracy</p>
                  <p className="font-serif text-xl font-bold text-soil">
                    {(metrics.accuracy * 100).toFixed(1)}%
                  </p>
                </div>
                <div className="bg-white p-3 rounded-xl border border-soil-border">
                  <p className="text-xs text-soil-muted">Precision</p>
                  <p className="font-serif text-xl font-bold text-soil">
                    {(metrics.precision_macro * 100).toFixed(1)}%
                  </p>
                </div>
                <div className="bg-white p-3 rounded-xl border border-soil-border">
                  <p className="text-xs text-soil-muted">Recall</p>
                  <p className="font-serif text-xl font-bold text-soil">
                    {(metrics.recall_macro * 100).toFixed(1)}%
                  </p>
                </div>
                <div className="bg-white p-3 rounded-xl border border-soil-border">
                  <p className="text-xs text-soil-muted">F1 Score</p>
                  <p className="font-serif text-xl font-bold text-soil">
                    {(metrics.f1_macro * 100).toFixed(1)}%
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-soil-muted">
                Metrics will appear here once MobileNetV2 is trained on PlantVillage via{" "}
                <code className="text-xs bg-white px-1.5 py-0.5 rounded">
                  train_crop_disease.py
                </code>{" "}
                or <code className="text-xs bg-white px-1.5 py-0.5 rounded">Crop_Disease_Colab.ipynb</code>.
              </p>
            )}
          </div>
        </div>
      </div>

      {history.length > 0 && (
        <div className="bg-white border border-soil-border rounded-2xl p-6">
          <h2 className="font-serif text-lg font-semibold text-soil mb-3">Past Leaf Checks</h2>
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
