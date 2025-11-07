import { useState } from "react";
import { BookOpen, BarChart3, Trophy, Settings, Menu, X } from "lucide-react";
import { Link } from "react-router-dom";

const menuItems = [
  { icon: BookOpen, label: "Journal History", path: "/history" },
  { icon: BarChart3, label: "Insights", path: "/insights" },
  { icon: Trophy, label: "Achievements", path: "/achievements" },
  { icon: Settings, label: "Settings", path: "/settings" },
];

export default function HamburgerMenu() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Hamburger button (only visible on mobile/tablet) */}
      <div className="fixed top-4 right-4 z-50 lg:hidden">
        <button
          onClick={() => setOpen(true)}
          className="p-3 rounded-full text-primary-foreground gradient-primary shadow-soft hover:opacity-90 transition-all"
        >
          <Menu size={26} />
        </button>
      </div>

      {/* Overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setOpen(false)}
        ></div>
      )}

      {/* Slide-in drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-64 bg-background text-foreground border-l border-border shadow-xl z-50 transform transition-transform duration-300 lg:hidden ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-semibold">Menu</h2>
          <button
            onClick={() => setOpen(false)}
            className="p-2 rounded-full hover:bg-muted transition-colors"
          >
            <X size={22} />
          </button>
        </div>

        {/* Navigation items */}
        <nav className="flex flex-col mt-4">
          {menuItems.map(({ icon: Icon, label, path }) => (
            <Link
              key={label}
              to={path}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-5 py-3 rounded-lg hover:bg-muted transition-colors"
            >
              <Icon size={20} className="text-primary" />
              <span className="text-base font-medium">{label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}
