import { useEffect, useState } from "react";
import { Users, MapPin, ShieldCheck, BadgeCheck } from "lucide-react";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/Toast";

export default function Community() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [tab, setTab] = useState("forum");
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [services, setServices] = useState([]);
  const [adminData, setAdminData] = useState(null);

  const load = () => {
    apiRequest("/forum/posts").then((r) => setPosts(r.posts || [])).catch(() => {});
    apiRequest(`/services/nearby?district=${encodeURIComponent(user?.district || "Sehore")}`)
      .then((r) => setServices(r.services || []))
      .catch(() => {});
    apiRequest("/admin/overview").then(setAdminData).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-soil">Community & Services</h1>
        <p className="text-sm text-soil-muted mt-1">District Q&A forum, nearby agri centers, and platform overview.</p>
      </div>

      <div className="flex gap-2">
        {[
          { id: "forum", label: "Farmer Forum", icon: Users },
          { id: "nearby", label: "Nearby Services", icon: MapPin },
          { id: "admin", label: "Admin Overview", icon: ShieldCheck },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 border ${
              tab === id ? "bg-leaf text-cream border-leaf" : "bg-surface text-soil border-soil-border"
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {tab === "forum" && (
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await apiRequest("/forum/posts", {
                method: "POST",
                body: JSON.stringify({ title, body, district: user?.district || "Sehore" }),
              });
              setTitle("");
              setBody("");
              showToast("Posted to forum!");
              load();
            }}
            className="bg-surface border border-soil-border rounded-2xl p-5 space-y-3"
          >
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Question title..." className="w-full px-3.5 py-2.5 rounded-xl border border-soil-border bg-cream" />
            <textarea required rows={2} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Describe your crop or mandi question..." className="w-full px-3.5 py-2.5 rounded-xl border border-soil-border bg-cream" />
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-leaf text-cream text-sm font-semibold">Post Question</button>
          </form>

          <div className="space-y-3">
            {posts.map((p) => (
              <div key={p.id} className="bg-surface border border-soil-border rounded-2xl p-5">
                <div className="flex items-center gap-2">
                  <h3 className="font-serif text-lg font-bold text-soil">{p.title}</h3>
                  {p.is_expert_verified && <BadgeCheck className="w-4 h-4 text-leaf" />}
                </div>
                <p className="text-xs text-soil-muted">{p.author_name} • {p.district}</p>
                <p className="text-sm text-soil mt-2">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "nearby" && (
        <div className="grid sm:grid-cols-2 gap-4">
          {services.map((s, i) => (
            <div key={i} className="bg-surface border border-soil-border rounded-2xl p-5 flex justify-between items-center">
              <div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-turmeric-light text-turmeric-dark">{s.type}</span>
                <h3 className="font-serif text-lg font-bold text-soil mt-1">{s.name}</h3>
                <p className="text-xs text-soil-muted">Phone: {s.phone}</p>
              </div>
              <span className="text-sm font-bold text-leaf">{s.distance}</span>
            </div>
          ))}
        </div>
      )}

      {tab === "admin" && adminData && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-surface border border-soil-border rounded-2xl p-4"><p className="text-xs text-soil-muted">Users</p><p className="font-serif text-2xl font-bold">{adminData.counts.users}</p></div>
          <div className="bg-surface border border-soil-border rounded-2xl p-4"><p className="text-xs text-soil-muted">Listings</p><p className="font-serif text-2xl font-bold">{adminData.counts.listings}</p></div>
          <div className="bg-surface border border-soil-border rounded-2xl p-4"><p className="text-xs text-soil-muted">Orders</p><p className="font-serif text-2xl font-bold">{adminData.counts.orders}</p></div>
          <div className="bg-surface border border-soil-border rounded-2xl p-4"><p className="text-xs text-soil-muted">Leaf Checks</p><p className="font-serif text-2xl font-bold">{adminData.counts.diagnoses}</p></div>
        </div>
      )}
    </div>
  );
}
