import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Plus, Search, Store, Check, X, ShoppingBag, Trash2, Mic } from "lucide-react";
import { apiRequest, UPLOADS_BASE } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/Toast";
import EmptyState from "../components/ui/EmptyState";
import { isSpeechRecognitionSupported, startListening } from "../utils/speech";

const CATEGORIES = ["All", "Grains", "Pulses", "Oilseeds", "Vegetables", "Dairy"];

export default function Marketplace() {
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const [listings, setListings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("All");
  const [showCreate, setShowCreate] = useState(false);
  const [orderModal, setOrderModal] = useState(null);
  const [orderQty, setOrderQty] = useState("100");
  const [orderMsg, setOrderMsg] = useState("");

  const [newListing, setNewListing] = useState({
    title: "",
    crop_name: "",
    category: "Grains",
    quantity_kg: "",
    price_per_kg: "",
    state: user?.state || "Madhya Pradesh",
    district: user?.district || "",
    mandi_name: "",
    description: "",
  });
  const [imageFile, setImageFile] = useState(null);

  const loadData = async () => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category !== "All") params.set("category", category);

    const [lRes, oRes] = await Promise.all([
      apiRequest(`/marketplace/listings?${params.toString()}`),
      apiRequest("/marketplace/orders"),
    ]);
    setListings(lRes.listings || []);
    setOrders(oRes.orders || []);
  };

  useEffect(() => {
    loadData().catch(() => {});
  }, [category]);

  const handleCreateListing = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(newListing).forEach(([k, v]) => fd.append(k, v));
      if (imageFile) fd.append("image", imageFile);

      await apiRequest("/marketplace/listings", { method: "POST", body: fd });
      showToast("Listing published!");
      setShowCreate(false);
      loadData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleDeleteListing = async (id) => {
    try {
      await apiRequest(`/marketplace/listings/${id}`, { method: "DELETE" });
      showToast("Listing removed.");
      loadData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    try {
      await apiRequest("/marketplace/orders", {
        method: "POST",
        body: JSON.stringify({
          listing_id: orderModal.id,
          quantity_kg: Number(orderQty),
          message: orderMsg,
        }),
      });
      showToast("Order inquiry sent!");
      setOrderModal(null);
      setOrderMsg("");
      loadData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleOrderStatus = async (orderId, status) => {
    try {
      await apiRequest(`/marketplace/orders/${orderId}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      showToast(`Order ${status}`);
      loadData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-soil">{t("marketplace.title")}</h1>
          <p className="text-sm text-soil-muted mt-1">{t("marketplace.subtitle")}</p>
        </div>
        {(user?.role === "farmer" || user?.role === "admin") && (
          <button
            onClick={() => setShowCreate((v) => !v)}
            className="btn-tap inline-flex items-center gap-2 px-5 rounded-xl bg-leaf text-cream text-sm font-semibold hover:bg-leaf-dark"
          >
            <Plus className="w-5 h-5" />
            <span>{showCreate ? t("marketplace.closeForm") : t("marketplace.postHarvest")}</span>
          </button>
        )}
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreateListing}
          className="bg-surface border border-soil-border rounded-2xl p-6 space-y-4"
        >
          <div className="grid sm:grid-cols-3 gap-4">
            <input
              required
              placeholder="Listing title (e.g. Sharbati Wheat)"
              value={newListing.title}
              onChange={(e) => setNewListing({ ...newListing, title: e.target.value })}
              className="px-3.5 py-3 rounded-xl border border-soil-border bg-cream text-soil"
            />
            <input
              required
              placeholder="Crop name (e.g. Wheat)"
              value={newListing.crop_name}
              onChange={(e) => setNewListing({ ...newListing, crop_name: e.target.value })}
              className="px-3.5 py-3 rounded-xl border border-soil-border bg-cream text-soil"
            />
            <select
              value={newListing.category}
              onChange={(e) => setNewListing({ ...newListing, category: e.target.value })}
              className="px-3.5 py-3 rounded-xl border border-soil-border bg-cream text-soil"
            >
              {CATEGORIES.filter((c) => c !== "All").map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="grid sm:grid-cols-4 gap-4">
            <input
              required
              type="number"
              placeholder="Quantity (kg)"
              value={newListing.quantity_kg}
              onChange={(e) => setNewListing({ ...newListing, quantity_kg: e.target.value })}
              className="px-3.5 py-3 rounded-xl border border-soil-border bg-cream text-soil"
            />
            <input
              required
              type="number"
              step="0.5"
              placeholder="Price / kg (₹)"
              value={newListing.price_per_kg}
              onChange={(e) => setNewListing({ ...newListing, price_per_kg: e.target.value })}
              className="px-3.5 py-3 rounded-xl border border-soil-border bg-cream text-soil"
            />
            <input
              required
              placeholder="District"
              value={newListing.district}
              onChange={(e) => setNewListing({ ...newListing, district: e.target.value })}
              className="px-3.5 py-3 rounded-xl border border-soil-border bg-cream text-soil"
            />
            <input
              placeholder="Mandi name (optional)"
              value={newListing.mandi_name}
              onChange={(e) => setNewListing({ ...newListing, mandi_name: e.target.value })}
              className="px-3.5 py-3 rounded-xl border border-soil-border bg-cream text-soil"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4 items-center">
            <input
              placeholder="Short description"
              value={newListing.description}
              onChange={(e) => setNewListing({ ...newListing, description: e.target.value })}
              className="px-3.5 py-3 rounded-xl border border-soil-border bg-cream text-soil"
            />
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="text-sm text-soil-muted"
            />
          </div>
          <button
            type="submit"
            className="btn-tap px-6 rounded-xl bg-leaf text-cream font-semibold hover:bg-leaf-dark"
          >
            {t("marketplace.postHarvest")}
          </button>
        </form>
      )}

      {/* Search & Category */}
      <div className="flex flex-col sm:flex-row gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadData();
          }}
          className="flex-1 flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-soil-muted absolute left-3.5 top-4" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("marketplace.searchPlaceholder")}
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
            className="px-4 py-3 rounded-xl bg-oat border border-soil-border font-medium text-sm"
          >
            {t("marketplace.searchBtn")}
          </button>
        </form>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {CATEGORIES.map((c) => (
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

      {listings.length === 0 ? (
        <EmptyState
          icon={Store}
          title={t("marketplace.noListings")}
          description={t("marketplace.subtitle")}
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {listings.map((item) => (
            <div
              key={item.id}
              className="bg-surface border border-soil-border rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex gap-4">
                {item.image_path && (
                  <img
                    src={`${UPLOADS_BASE}${item.image_path}`}
                    alt={item.title}
                    loading="lazy"
                    className="w-24 h-24 rounded-xl object-cover shrink-0 border border-soil-border"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-lg font-bold text-soil truncate">
                      {item.title}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-oat text-xs font-semibold text-soil shrink-0">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-xs text-soil-muted mt-0.5">
                    {item.farmer_name} • {item.district}, {item.state}
                  </p>
                  {item.description && (
                    <p className="text-sm text-soil-muted mt-2 line-clamp-2">{item.description}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-soil-border">
                <div>
                  <span className="font-serif text-xl font-bold text-leaf">
                    ₹{item.price_per_kg}/kg
                  </span>
                  <span className="text-xs text-soil-muted ml-2">
                    ({item.quantity_kg} {t("marketplace.available")})
                  </span>
                </div>
                {item.farmer_id === user?.id ? (
                  <button
                    onClick={() => handleDeleteListing(item.id)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-red-500/10 text-red-600 text-xs font-semibold"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>{t("marketplace.delete")}</span>
                  </button>
                ) : (
                  <button
                    onClick={() => setOrderModal(item)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-turmeric text-soil text-sm font-semibold"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>{t("marketplace.sendInquiry")}</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {orders.length > 0 && (
        <div className="bg-surface border border-soil-border rounded-2xl p-6">
          <h2 className="font-serif text-xl font-bold text-soil mb-4">
            {user?.role === "farmer"
              ? t("marketplace.incomingOrders")
              : t("marketplace.yourOrders")}
          </h2>
          <div className="divide-y divide-soil-border">
            {orders.map((o) => (
              <div
                key={o.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold text-soil">
                    {o.listing_title} — {o.quantity_kg} kg (₹
                    {Number(o.total_price).toLocaleString("en-IN")})
                  </p>
                  <p className="text-xs text-soil-muted">
                    {o.buyer_name} {o.message ? `• "${o.message}"` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase px-2.5 py-1 rounded-full bg-oat text-soil">
                    {o.status}
                  </span>
                  {user?.role === "farmer" && o.status === "pending" && (
                    <>
                      <button
                        onClick={() => handleOrderStatus(o.id, "accepted")}
                        className="p-2 rounded-lg bg-leaf-light text-leaf-dark"
                        aria-label="Accept"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleOrderStatus(o.id, "rejected")}
                        className="p-2 rounded-lg bg-red-500/10 text-red-600"
                        aria-label="Reject"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {orderModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handlePlaceOrder}
            className="bg-surface rounded-2xl max-w-md w-full p-6 space-y-4 border border-soil-border"
          >
            <h3 className="font-serif text-xl font-bold text-soil">{orderModal.title}</h3>
            <div>
              <label className="block text-sm font-medium text-soil mb-1">Quantity (kg)</label>
              <input
                type="number"
                min="1"
                max={orderModal.quantity_kg}
                required
                value={orderQty}
                onChange={(e) => setOrderQty(e.target.value)}
                className="w-full px-3.5 py-3 rounded-xl border border-soil-border bg-cream text-soil"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-soil mb-1">Message</label>
              <textarea
                rows={3}
                value={orderMsg}
                onChange={(e) => setOrderMsg(e.target.value)}
                className="w-full px-3.5 py-3 rounded-xl border border-soil-border bg-cream text-soil"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOrderModal(null)}
                className="px-4 py-2.5 rounded-xl border border-soil-border text-sm font-medium"
              >
                {t("marketplace.closeForm")}
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-leaf text-cream text-sm font-semibold"
              >
                {t("marketplace.sendInquiry")}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
