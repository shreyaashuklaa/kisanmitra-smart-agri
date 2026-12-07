import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate, Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  LayoutDashboard,
  Leaf,
  Stethoscope,
  Sprout,
  Store,
  Landmark,
  MessageSquare,
  LogOut,
  Palette,
  UserCircle,
  WifiOff,
  Type,
  Wrench,
  Users,
  PanelLeftClose,
  PanelLeftOpen,
  ArrowUp,
  Sparkles,
  Bell,
  Search,
} from "lucide-react";
import Logo from "../Logo";
import { useAuth } from "../../context/AuthContext";
import { THEMES, useTheme } from "../../context/ThemeContext";
import { useTextSize } from "../../context/TextSizeContext";
import { LANGUAGES } from "../../i18n";

export default function AppShell() {
  const { user, logout } = useAuth();
  const { theme, setTheme, reduceMotion, setReduceMotion } = useTheme();
  const { textSize, setTextSize } = useTextSize();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const [offline, setOffline] = useState(!navigator.onLine);
  const [collapsed, setCollapsed] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [quickSearch, setQuickSearch] = useState("");

  useEffect(() => {
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const changeLang = (code) => {
    i18n.changeLanguage(code);
    localStorage.setItem("agri_lang", code);
  };

  const cycleTextSize = () => {
    const order = ["normal", "large", "xl"];
    setTextSize(order[(order.indexOf(textSize) + 1) % order.length]);
  };

  const NAV_GROUPS = [
    {
      title: t("nav.groupFarm"),
      items: [
        { to: "/", label: t("nav.dashboard"), icon: LayoutDashboard },
        { to: "/disease", label: t("nav.disease"), icon: Leaf },
        { to: "/livestock", label: t("nav.livestock"), icon: Stethoscope },
        { to: "/recommend", label: t("nav.recommend"), icon: Sprout },
      ],
    },
    {
      title: t("nav.groupMarket"),
      items: [
        { to: "/marketplace", label: t("nav.marketplace"), icon: Store },
        { to: "/schemes", label: t("nav.schemes"), icon: Landmark },
      ],
    },
    {
      title: t("nav.groupHelp"),
      items: [
        { to: "/tools", label: t("nav.tools"), icon: Wrench },
        { to: "/community", label: t("nav.community"), icon: Users },
        { to: "/sahayak", label: t("nav.sahayak"), icon: MessageSquare },
      ],
    },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    const q = quickSearch.trim().toLowerCase();
    if (!q) return;
    if (q.includes("pm") || q.includes("scheme") || q.includes("kcc")) navigate("/schemes");
    else if (q.includes("wheat") || q.includes("soy") || q.includes("mandi")) navigate("/marketplace");
    else navigate("/sahayak");
    setQuickSearch("");
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-cream text-soil">
      {/* Desktop Sidebar (solid dark forest/terracotta/charcoal) */}
      <aside
        style={{ backgroundColor: "var(--sidebar-bg)" }}
        className={`hidden md:flex md:flex-col md:fixed md:inset-y-0 text-[#FAF7F2] px-3 py-5 transition-all duration-200 ${
          collapsed ? "md:w-20" : "md:w-64"
        }`}
      >
        <div className="px-2 mb-5 flex items-center justify-between">
          <Logo compact={collapsed} />
          <button
            onClick={() => setCollapsed((v) => !v)}
            className="p-1.5 rounded-full text-[#FAF7F2]/75 hover:bg-white/10 hover:text-white"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 space-y-4 overflow-y-auto">
          {NAV_GROUPS.map((grp) => (
            <div key={grp.title}>
              {!collapsed && (
                <p className="px-3 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FAF7F2]/60">
                  {grp.title}
                </p>
              )}
              <div className="space-y-1">
                {grp.items.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={to === "/"}
                    title={collapsed ? label : undefined}
                    style={({ isActive }) =>
                      isActive
                        ? { backgroundColor: "var(--sidebar-pill)", color: "var(--sidebar-pill-text)" }
                        : undefined
                    }
                    className={({ isActive }) =>
                      `group flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm font-semibold min-h-[48px] transition-all duration-150 ${
                        isActive
                          ? "shadow-md"
                          : "text-[#FAF7F2]/85 hover:bg-white/10 hover:text-white"
                      }`
                    }
                  >
                    <Icon className="w-5 h-5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
                    {!collapsed && <span className="truncate">{label}</span>}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="pt-3 border-t border-white/15 mt-3 space-y-1">
          <Link
            to="/profile"
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-2xl text-sm font-medium text-[#FAF7F2] hover:bg-white/10"
          >
            <UserCircle className="w-5 h-5 shrink-0" />
            {!collapsed && (
              <div className="min-w-0">
                <p className="font-semibold truncate">{user?.name}</p>
                <p className="text-xs text-[#FAF7F2]/70 truncate">
                  {user?.district || user?.role}
                </p>
              </div>
            )}
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-full text-sm font-medium text-[#FAF7F2]/80 hover:bg-red-500/20 hover:text-white"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>{t("nav.signOut")}</span>}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-200 ${collapsed ? "md:pl-20" : "md:pl-64"}`}>
        {/* Top Bar */}
        <header
          className={`sticky top-0 z-30 bg-surface/95 border-b border-soil-border px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 transition-shadow duration-200 ${
            scrolled ? "shadow-md" : ""
          }`}
        >
          <div className="md:hidden">
            <Logo compact />
          </div>

          <form onSubmit={handleGlobalSearch} className="hidden lg:flex items-center relative w-72">
            <Search className="w-4 h-4 text-soil-muted absolute left-3" />
            <input
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder={t("nav.searchPlaceholder")}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-soil-border bg-cream text-xs text-soil"
            />
          </form>

          <div className="flex items-center gap-2 ml-auto relative">
            <Link
              to="/tools"
              aria-label="Alerts"
              className="p-2.5 rounded-xl border border-soil-border bg-oat text-soil relative min-h-[42px] min-w-[42px] flex items-center justify-center"
            >
              <Bell className="w-4 h-4" />
              <span className="w-2 h-2 rounded-full bg-turmeric absolute top-2 right-2" />
            </Link>

            <select
              aria-label="Language"
              value={i18n.language}
              onChange={(e) => changeLang(e.target.value)}
              className="px-2.5 py-2 rounded-xl border border-soil-border bg-oat text-soil text-xs font-semibold min-h-[42px]"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.native}
                </option>
              ))}
            </select>

            <button
              onClick={cycleTextSize}
              title={`${t("controls.textSize")}: ${textSize}`}
              className="px-2.5 py-2 rounded-xl border border-soil-border bg-oat text-soil text-xs font-semibold inline-flex items-center gap-1 min-h-[42px]"
            >
              <Type className="w-4 h-4" />
              <span className="hidden sm:inline capitalize">{textSize}</span>
            </button>

            <button
              onClick={() => setReduceMotion((v) => !v)}
              title={reduceMotion ? "Animations reduced" : "Reduce motion"}
              aria-label="Reduce motion"
              className={`p-2.5 rounded-xl border text-xs font-semibold min-h-[42px] flex items-center ${
                reduceMotion ? "bg-leaf text-cream border-leaf" : "bg-oat text-soil border-soil-border"
              }`}
            >
              <Sparkles className="w-4 h-4" />
            </button>

            {/* 5-Theme Palette Picker */}
            <button
              onClick={() => setShowThemeMenu((v) => !v)}
              aria-label="Theme picker"
              className="p-2.5 rounded-xl border border-soil-border bg-oat text-soil min-h-[42px] min-w-[42px] flex items-center justify-center"
            >
              <Palette className="w-4 h-4" />
            </button>

            {showThemeMenu && (
              <div className="absolute right-0 top-12 w-56 bg-surface border border-soil-border rounded-2xl shadow-xl p-2 z-50 space-y-1">
                {THEMES.map((th) => (
                  <button
                    key={th.id}
                    onClick={() => {
                      setTheme(th.id);
                      setShowThemeMenu(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold ${
                      theme === th.id ? "bg-leaf text-cream" : "text-soil hover:bg-oat"
                    }`}
                  >
                    <span>{th.name}</span>
                    <span className="flex gap-1">
                      {th.swatches.map((hex, i) => (
                        <span
                          key={i}
                          className="w-3 h-3 rounded-full border border-black/15"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <Link
              to="/profile"
              className="md:hidden p-2 rounded-xl border border-soil-border bg-oat text-soil min-h-[42px] min-w-[42px] flex items-center justify-center"
              aria-label={t("nav.profile")}
            >
              <UserCircle className="w-5 h-5" />
            </Link>
          </div>
        </header>

        {offline && (
          <div className="bg-turmeric text-soil px-4 py-2 text-xs font-semibold flex items-center justify-center gap-2">
            <WifiOff className="w-4 h-4" />
            <span>{t("app.offline")}</span>
          </div>
        )}

        <main className="flex-1 pb-24 md:pb-10">
          <div key={location.pathname} className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 animate-fade-up">
            <Outlet />
          </div>
        </main>
      </div>

      {scrolled && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Scroll to top"
          className="fixed bottom-20 md:bottom-6 left-4 md:left-72 z-40 p-3 rounded-full bg-surface border border-soil-border text-soil shadow-md hover:border-leaf"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      {/* Floating Sahayak Button */}
      <Link
        to="/sahayak"
        aria-label={t("nav.sahayak")}
        className="fixed bottom-20 md:bottom-6 right-4 z-40 flex items-center gap-2 px-4 py-3.5 rounded-full bg-turmeric text-soil font-semibold shadow-lg hover:bg-turmeric-dark hover:text-cream"
      >
        <MessageSquare className="w-5 h-5" />
        <span className="hidden sm:inline text-sm">{t("nav.sahayak")}</span>
      </Link>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-surface border-t border-soil-border flex justify-around py-1.5 z-30">
        {[
          { to: "/", label: t("nav.dashboard"), icon: LayoutDashboard },
          { to: "/disease", label: t("nav.disease"), icon: Leaf },
          { to: "/tools", label: "Tools", icon: Wrench },
          { to: "/marketplace", label: t("nav.marketplace"), icon: Store },
          { to: "/schemes", label: t("nav.schemes"), icon: Landmark },
        ].map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-2 py-1.5 text-[11px] font-medium min-w-[60px] ${
                isActive ? "text-leaf" : "text-soil-muted"
              }`
            }
          >
            <Icon className="w-5 h-5" />
            <span className="truncate max-w-[64px]">{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
