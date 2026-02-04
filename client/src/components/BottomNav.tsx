import { Home, Briefcase, GraduationCap, Users, BookOpen } from "lucide-react";
import { Link, useLocation } from "wouter";

const navItems = [
  { path: "/", icon: Home, label: "Home", color: "text-blue-600 dark:text-blue-400" },
  { path: "/jobs", icon: Briefcase, label: "Jobs", color: "text-yellow-600 dark:text-yellow-400" },
  { path: "/training", icon: GraduationCap, label: "Training", color: "text-green-600 dark:text-green-400" },
  { path: "/mentors", icon: Users, label: "Mentors", color: "text-purple-600 dark:text-purple-400" },
  { path: "/knowledge", icon: BookOpen, label: "Knowledge", color: "text-orange-600 dark:text-orange-400" },
];

export function BottomNav() {
  const [location] = useLocation();

  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 bg-card border-t border-card-border z-50 safe-area-pb"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0)" }}
      data-testid="nav-bottom"
    >
      <div className="flex justify-around items-center h-16 px-2 gap-1">
        {navItems.map((item) => {
          const isActive = location === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              href={item.path}
              data-testid={`nav-link-${item.label.toLowerCase()}`}
            >
              <button
                className={`flex flex-col items-center justify-center min-w-[64px] h-12 px-3 rounded-lg transition-colors ${
                  isActive
                    ? item.color
                    : "text-muted-foreground hover-elevate"
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? "fill-current" : ""}`} />
                <span className="text-[10px] font-medium mt-1 leading-none">
                  {item.label}
                </span>
              </button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
