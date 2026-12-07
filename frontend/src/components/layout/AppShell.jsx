import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Leaf,
  Stethoscope,
  Sprout,
  Store,
  Landmark,
  MessageSquare,
  LogOut,
} from "lucide-react";
import Logo from "../Logo";
import { useAuth } from "../../context/AuthContext";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/disease", label: "Crop Disease", icon: Leaf },
  { to: "/livestock", label: "Livestock", icon: Stethoscope },
  { to: "/recommend", label: "Crop Planner", icon: Sprout },
  { to: "/marketplace", label: "Marketplace", icon: Store },
  { to: "/schemes", label: "Govt Schemes", icon: Landmark },
  { to: "/chatbot", label: "Ask Sahayak", icon: MessageSquare },
];

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-cream text-soil">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-oat/70 border-r border-soil-border px-4 py-5">
        <div className="px-2 mb-6">
          <Logo />
        </div>

        <nav className="flex-1 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-leaf text-cream shadow-sm"
                    : "text-soil-muted hover:bg-oat hover:text-soil"
                }`
              }
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="pt-4 border-t border-soil-border mt-4">
          <div className="px-3 py-2 mb-2">
            <p className="text-sm font-semibold text-soil truncate">{user?.name}</p>
            <p className="text-xs text-soil-muted capitalize">
              {user?.role} {user?.district ? `• ${user.district}` : ""}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-soil-muted hover:bg-red-50 hover:text-red-700 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="md:hidden flex items-center justify-between px-4 py-3 bg-oat border-b border-soil-border sticky top-0 z-30">
        <Logo />
        <button
          onClick={handleLogout}
          className="p-2 rounded-lg text-soil-muted hover:bg-cream"
          aria-label="Sign out"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 md:pl-64 pb-20 md:pb-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-soil-border flex justify-around py-1.5 z-30">
        {NAV_ITEMS.slice(0, 5).map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-medium ${
                isActive ? "text-leaf" : "text-soil-muted"
              }`
            }
          >
            <Icon className="w-5 h-5" />
            <span>{label.split(" ")[0]}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
