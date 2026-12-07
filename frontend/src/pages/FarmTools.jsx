import { useEffect, useState } from "react";
import { Calendar, Calculator, Wallet, Bell, FlaskConical, RefreshCw, AlertTriangle, CheckCircle2, Trash2 } from "lucide-react";
import { apiRequest } from "../services/api";
import { useToast } from "../components/ui/Toast";

export default function FarmTools() {
  const { showToast } = useToast();
  const [tab, setTab] = useState("calendar");

  // Calendar
  const [tasks, setTasks] = useState([]);
  const [calCrop, setCalCrop] = useState("Wheat");

  // Calculator
  const [calcForm, setCalcForm] = useState({ crop_name: "Wheat", acres: "2", soil_n: "240" });
  const [calcRes, setCalcRes] = useState(null);

  // Ledger
  const [ledger, setLedger] = useState({ entries: [], summary: {} });
  const [entryForm, setEntryForm] = useState({ entry_type: "expense", category: "Seed", crop_name: "Wheat", amount_inr: "", note: "" });

  // Mandi Alerts & Trends
  const [alerts, setAlerts] = useState([]);
  const [alertCrop, setAlertCrop] = useState("Wheat");
  const [alertPrice, setAlertPrice] = useState("3000");
  const [trends, setTrends] = useState([]);

  // Soil & Rotation & Outbreaks
  const [soilRes, setSoilRes] = useState(null);
  const [lastCrop, setLastCrop] = useState("Soybean");
  const [rotRes, setRotRes] = useState(null);
  const [outbreaks, setOutbreaks] = useState([]);

  const loadAll = () => {
    apiRequest("/calendar").then((r) => setTasks(r.tasks || [])).catch(() => {});
    apiRequest("/ledger").then(setLedger).catch(() => {});
    apiRequest("/mandi/alerts").then((r) => setAlerts(r.alerts || [])).catch(() => {});
    apiRequest(`/mandi/trends?crop=${alertCrop}`).then((r) => setTrends(r.series || [])).catch(() => {});
    apiRequest("/outbreaks").then((r) => setOutbreaks(r.alerts || [])).catch(() => {});
  };

  useEffect(() => { loadAll(); }, []);

  const TABS = [
    { id: "calendar", label: "Crop Calendar", icon: Calendar },
    { id: "calc", label: "Fertilizer Calc", icon: Calculator },
    { id: "ledger", label: "Farm Ledger", icon: Wallet },
    { id: "mandi", label: "Price Alerts", icon: Bell },
    { id: "soil", label: "Soil & Rotation", icon: FlaskConical },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-soil">Farm Tools & Alerts</h1>
        <p className="text-sm text-soil-muted mt-1">Daily schedule, fertilizer dosage, expense ledger, mandi alerts, and soil health.</p>
      </div>

      {outbreaks.length > 0 && (
        <div className="p-4 rounded-2xl bg-turmeric-light border border-turmeric/40 flex items-start gap-3 text-sm">
          <AlertTriangle className="w-5 h-5 text-turmeric-dark shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-soil">Outbreak Watch ({outbreaks[0].district}): {outbreaks[0].disease}</p>
            <p className="text-soil-muted">{outbreaks[0].reason} {outbreaks[0].action}</p>
          </div>
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap border ${
              tab === id ? "bg-leaf text-cream border-leaf" : "bg-surface text-soil border-soil-border"
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {tab === "calendar" && (
        <div className="bg-surface border border-soil-border rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            <input value={calCrop} onChange={(e) => setCalCrop(e.target.value)} className="px-3.5 py-2.5 rounded-xl border border-soil-border bg-cream text-soil" />
            <button
              onClick={async () => {
                await apiRequest("/calendar/generate", { method: "POST", body: JSON.stringify({ crop_name: calCrop }) });
                showToast("Schedule generated!");
                loadAll();
              }}
              className="px-4 py-2.5 rounded-xl bg-leaf text-cream text-sm font-semibold"
            >
              Generate Schedule
            </button>
          </div>
          <div className="divide-y divide-soil-border">
            {tasks.map((t) => (
              <div key={t.id} className="py-3 flex items-center justify-between gap-3">
                <button
                  onClick={async () => {
                    await apiRequest(`/calendar/${t.id}`, { method: "PATCH" });
                    loadAll();
                  }}
                  className="flex items-center gap-3 text-left"
                >
                  <CheckCircle2 className={`w-5 h-5 ${t.is_done ? "text-leaf" : "text-soil-muted"}`} />
                  <div>
                    <p className={`text-sm font-semibold ${t.is_done ? "line-through text-soil-muted" : "text-soil"}`}>{t.title}</p>
                    <p className="text-xs text-soil-muted">{t.crop_name} • {t.task_type}</p>
                  </div>
                </button>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-oat text-soil">{t.due_date}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "calc" && (
        <div className="bg-surface border border-soil-border rounded-2xl p-6 space-y-4">
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-soil mb-1">Crop Name</label>
              <select
                value={calcForm.crop_name}
                onChange={(e) => setCalcForm({ ...calcForm, crop_name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-soil-border bg-cream text-soil"
              >
                {["Wheat", "Paddy (Rice)", "Soybean", "Cotton", "Chickpea (Chana)", "Mustard", "Maize", "Sugarcane", "Groundnut", "Tomato"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-soil mb-1">Land Size (Acres)</label>
              <input type="number" value={calcForm.acres} onChange={(e) => setCalcForm({ ...calcForm, acres: e.target.value })} placeholder="e.g. 2" className="w-full px-3.5 py-2.5 rounded-xl border border-soil-border bg-cream text-soil" />
            </div>
            <div>
              <label className="block text-sm font-medium text-soil mb-1">Soil Nitrogen N (kg/ha)</label>
              <input type="number" value={calcForm.soil_n} onChange={(e) => setCalcForm({ ...calcForm, soil_n: e.target.value })} placeholder="Default: 240" className="w-full px-3.5 py-2.5 rounded-xl border border-soil-border bg-cream text-soil" />
            </div>
          </div>
          <button
            onClick={async () => {
              const res = await apiRequest("/calculator", { method: "POST", body: JSON.stringify(calcForm) });
              setCalcRes(res);
            }}
            className="px-5 py-2.5 rounded-xl bg-leaf text-cream text-sm font-semibold"
          >
            Calculate Dosage
          </button>
          {calcRes && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-oat"><p className="text-xs text-soil-muted">Urea</p><p className="font-serif text-xl font-bold">{calcRes.urea_kg} kg</p></div>
              <div className="p-3 rounded-xl bg-oat"><p className="text-xs text-soil-muted">DAP</p><p className="font-serif text-xl font-bold">{calcRes.dap_kg} kg</p></div>
              <div className="p-3 rounded-xl bg-oat"><p className="text-xs text-soil-muted">MOP</p><p className="font-serif text-xl font-bold">{calcRes.mop_kg} kg</p></div>
              <div className="p-3 rounded-xl bg-leaf-light"><p className="text-xs text-leaf-dark">Spray Mix</p><p className="font-serif text-sm font-bold text-leaf-dark">{calcRes.pesticide_ml} ml in {calcRes.water_litres} L</p></div>
            </div>
          )}
        </div>
      )}

      {tab === "ledger" && (
        <div className="bg-surface border border-soil-border rounded-2xl p-6 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-oat"><p className="text-xs text-soil-muted">Expense</p><p className="font-serif text-xl font-bold text-soil">₹{Number(ledger.summary.total_expense || 0).toLocaleString("en-IN")}</p></div>
            <div className="p-3 rounded-xl bg-oat"><p className="text-xs text-soil-muted">Income</p><p className="font-serif text-xl font-bold text-soil">₹{Number(ledger.summary.total_income || 0).toLocaleString("en-IN")}</p></div>
            <div className={`p-3 rounded-xl ${(ledger.summary.net_profit || 0) < 0 ? "bg-red-500/10" : "bg-leaf-light"}`}>
              <p className={`text-xs ${(ledger.summary.net_profit || 0) < 0 ? "text-red-600" : "text-leaf-dark"}`}>
                {(ledger.summary.net_profit || 0) < 0 ? "Net Loss" : "Net Profit"}
              </p>
              <p className={`font-serif text-xl font-bold ${(ledger.summary.net_profit || 0) < 0 ? "text-red-600" : "text-leaf-dark"}`}>
                {(ledger.summary.net_profit || 0) < 0 ? "-" : ""}₹{Math.abs(ledger.summary.net_profit || 0).toLocaleString("en-IN")}
              </p>
            </div>
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await apiRequest("/ledger", { method: "POST", body: JSON.stringify(entryForm) });
              setEntryForm({ ...entryForm, amount_inr: "", note: "" });
              loadAll();
            }}
            className="grid sm:grid-cols-4 gap-2"
          >
            <select value={entryForm.entry_type} onChange={(e) => setEntryForm({ ...entryForm, entry_type: e.target.value })} className="px-3 py-2.5 rounded-xl border border-soil-border bg-cream text-soil">
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
            <select value={entryForm.category} onChange={(e) => setEntryForm({ ...entryForm, category: e.target.value })} className="px-3 py-2.5 rounded-xl border border-soil-border bg-cream text-soil">
              {["Seed", "Fertilizer", "Labor", "Irrigation", "Pesticide", "Crop Sale", "Other"].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input required type="number" value={entryForm.amount_inr} onChange={(e) => setEntryForm({ ...entryForm, amount_inr: e.target.value })} placeholder="Amount (₹)" className="px-3 py-2.5 rounded-xl border border-soil-border bg-cream text-soil" />
            <button type="submit" className="px-4 py-2.5 rounded-xl bg-leaf text-cream font-semibold text-sm">Add Entry</button>
          </form>
          <div className="divide-y divide-soil-border">
            {ledger.entries.map((e) => (
              <div key={e.id} className="py-2.5 flex justify-between items-center text-sm">
                <span className="text-soil">{e.category} • <span className="text-xs text-soil-muted">{e.entry_date}</span></span>
                <div className="flex items-center gap-3">
                  <span className={`font-bold ${e.entry_type === "expense" ? "text-red-600" : "text-leaf"}`}>
                    {e.entry_type === "expense" ? "-" : "+"}₹{Number(e.amount_inr).toLocaleString("en-IN")}
                  </span>
                  <button onClick={async () => { await apiRequest(`/ledger/${e.id}`, { method: "DELETE" }); loadAll(); }} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "mandi" && (
        <div className="bg-surface border border-soil-border rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            <input value={alertCrop} onChange={(e) => setAlertCrop(e.target.value)} className="px-3 py-2 rounded-xl border border-soil-border bg-cream" />
            <input type="number" value={alertPrice} onChange={(e) => setAlertPrice(e.target.value)} className="px-3 py-2 rounded-xl border border-soil-border bg-cream w-32" />
            <button
              onClick={async () => {
                await apiRequest("/mandi/alerts", { method: "POST", body: JSON.stringify({ crop_name: alertCrop, target_price: alertPrice }) });
                showToast("Price alert set!");
                loadAll();
              }}
              className="px-4 py-2 rounded-xl bg-leaf text-cream text-sm font-semibold"
            >
              Set Alert
            </button>
          </div>
          {alerts.map((a) => (
            <div key={a.id} className="p-3 rounded-xl bg-oat flex justify-between text-sm">
              <span>{a.crop_name} target: ₹{a.target_price}/qtl</span>
              <span className={`font-bold ${a.is_triggered ? "text-leaf" : "text-soil-muted"}`}>{a.is_triggered ? "Target Reached!" : "Watching"}</span>
            </div>
          ))}
          <div>
            <p className="text-xs font-semibold uppercase text-soil-muted mb-2">30-Day Price Trend ({alertCrop})</p>
            <div className="flex items-end gap-1 h-24">
              {trends.map((pt, i) => (
                <div key={i} title={`${pt.date}: ₹${pt.price}`} className="flex-1 bg-leaf/70 rounded-t" style={{ height: `${Math.max(20, ((pt.price - 2500) / 800) * 100)}%` }} />
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "soil" && (
        <div className="grid md:grid-cols-2 gap-5">
          <div className="bg-surface border border-soil-border rounded-2xl p-6 space-y-3">
            <h2 className="font-serif text-lg font-bold text-soil">Soil Health Card Reader</h2>
            <p className="text-xs text-soil-muted">
              Upload a photo of your Soil Health Card to read N, P, K and pH levels automatically.
            </p>
            <label className="block border-2 border-dashed border-soil-border hover:border-leaf rounded-xl p-4 text-center cursor-pointer bg-cream/60 text-sm font-medium text-soil">
              Tap to upload Soil Card photo
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const fd = new FormData();
                  if (e.target.files?.[0]) fd.append("image", e.target.files[0]);
                  const res = await apiRequest("/soil/read", { method: "POST", body: fd });
                  setSoilRes(res);
                }}
                className="hidden"
              />
            </label>
            {soilRes && (
              <div className="p-3 rounded-xl bg-oat text-sm space-y-1">
                <p><strong>N:</strong> {soilRes.n_kg_ha} kg/ha • <strong>P:</strong> {soilRes.p_kg_ha} • <strong>K:</strong> {soilRes.k_kg_ha} • <strong>pH:</strong> {soilRes.ph}</p>
                <p className="text-xs text-soil-muted">{soilRes.note}</p>
              </div>
            )}
          </div>
          <div className="bg-surface border border-soil-border rounded-2xl p-6 space-y-3">
            <h2 className="font-serif text-lg font-bold text-soil">Crop Rotation Advisor</h2>
            <p className="text-xs text-soil-muted">
              Pick the crop you grew last season to see what keeps your soil healthy next.
            </p>
            <div>
              <label className="block text-xs font-medium text-soil mb-1">Last Crop Grown</label>
              <div className="flex gap-2">
                <select
                  value={lastCrop}
                  onChange={(e) => setLastCrop(e.target.value)}
                  className="flex-1 px-3 py-2.5 rounded-xl border border-soil-border bg-cream text-soil"
                >
                  {["Soybean", "Wheat", "Paddy (Rice)", "Cotton", "Maize", "Mustard", "Chickpea"].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <button
                  onClick={async () => {
                    const res = await apiRequest("/rotation", { method: "POST", body: JSON.stringify({ last_crop: lastCrop }) });
                    setRotRes(res);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-leaf text-cream text-sm font-semibold inline-flex items-center gap-1"
                >
                  <RefreshCw className="w-4 h-4" /> Suggest
                </button>
              </div>
            </div>
            {rotRes && (
              <div className="p-3 rounded-xl bg-leaf-light text-sm">
                <p className="font-bold text-leaf-dark">Next: {rotRes.next_crops.join(", ")}</p>
                <p className="text-xs text-soil mt-1">{rotRes.reason}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
