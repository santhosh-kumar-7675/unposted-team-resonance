import {
  Home,
  Mic,
  Users,
  UserCircle2,
  Lock,
  Plus,
  BookOpen,
  BarChart3,
  Trophy,
  Settings,
  Mic2,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import BottomMenu from "./BottomMenu";
import HamburgerMenu from "./HamburgerMenu";
import { Separator } from "./ui/separator";

const navItems = [
  { icon: Home, label: "Home", path: "/" },
  { icon: Mic, label: "Pods", path: "/pods" },
  { icon: Plus, label: "New", isSpecial: true }, // special + icon (no navigation)
  { icon: Users, label: "Clubs", path: "/clubs" },
  { icon: UserCircle2, label: "Profile", path: "/profile" },
];

const UnpostedMenu = [
  { icon: Mic2, label: "Home", path: "/home" },

  { icon: BookOpen, label: "Journal History", path: "/history" },
  { icon: BarChart3, label: "Insights", path: "/insights" },
  { icon: Trophy, label: "Achievements", path: "/achievements" },
  { icon: Settings, label: "Settings", path: "/settings" },
];

export const Sidebar = () => {
  const handlePlusClick = () => {
    console.log("➕ clicked — no navigation");
  };

  return (
    <>
      {/* 🖥️ Desktop Sidebar */}
      <aside className="hidden md:flex w-64 min-h-screen bg-card border-r border-border p-6 flex-col fixed">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-primary">
            Unposted
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Your Private Voice Journal
          </p>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) =>
            item.isSpecial ? (
              <button
                key={item.label}
                onClick={handlePlusClick}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 text-primary hover:bg-primary/10"
                )}
              >
                <BottomMenu />

              </button>
            ) : (
              <NavLink
                key={item.path}
                to={item.path!}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-soft"
                      : "text-foreground hover:bg-muted"
                  )
                }
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            )
          )}
          <Separator />

          {UnpostedMenu.map((item) => (
            <NavLink
              key={item.path}
              to={item.path!}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-soft"
                    : "text-foreground hover:bg-muted"
                )
              }
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto pt-6 border-t border-border">
          <div className="flex items-start gap-2 text-xs text-muted-foreground">
            <Lock className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <p>All data stored securely on your device</p>
          </div>
        </div>
      </aside>

      {/* 📱 Mobile Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 bg-card border-b border-border px-4 py-3 flex justify-center z-50">
        <h1 className="text-lg font-bold text-primary">
          Unposted
        </h1>
        <HamburgerMenu />
      </header>

      {/* 📱 Mobile Bottom Navigation */}
      <footer className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border flex justify-around items-center py-2 z-50">
        {navItems.map((item) =>
          item.isSpecial ? (
            <BottomMenu />

          ) : (
            <NavLink
              key={item.path}
              to={item.path!}
              className={({ isActive }) =>
                cn(
                  "flex flex-col items-center text-xs transition-all duration-300",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )
              }
            >
              <item.icon className="w-5 h-5 mb-1" />
              <span className="text-[10px]">{item.label}</span>
            </NavLink>
          )
        )}
      </footer>
    </>
  );
};
