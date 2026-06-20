import { NavLink } from "react-router";
import { LayoutDashboard, CalendarCheck, BarChart3, Settings } from "lucide-react";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/tracker", label: "Daily Tracker", icon: CalendarCheck },
  { to: "/summary", label: "Weekly Summary", icon: BarChart3 },
  { to: "/schedule", label: "Schedule Setup", icon: Settings },
];

export function Navigation() {
  return (
    <nav className="border-b border-border bg-white">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          <span className="text-lg font-semibold text-foreground tracking-tight">
            StudyTrack
          </span>
          <div className="flex gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`
                }
              >
                <item.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{item.label}</span>
              </NavLink>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
