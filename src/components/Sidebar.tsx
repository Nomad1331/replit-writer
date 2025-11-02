import { NavLink } from "react-router-dom";
import { FileText, FolderOpen, Settings, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const navItems = [
    { to: "/", icon: Sparkles, label: "Generator" },
    { to: "/drafts", icon: FolderOpen, label: "Drafts" },
    { to: "/settings", icon: Settings, label: "Settings" },
  ];

  return (
    <aside className="w-64 border-r border-border bg-sidebar flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-primary flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-foreground">BlogWriter AI</h1>
            <p className="text-xs text-muted-foreground">ContactJournalists.com</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all",
                isActive
                  ? "bg-sidebar-accent text-foreground font-medium"
                  : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground"
              )
            }
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="bg-card/50 rounded-lg p-4 space-y-2">
          <p className="text-xs font-medium text-foreground">Need Help?</p>
          <p className="text-xs text-muted-foreground">
            Your API key is stored locally and never sent to our servers.
          </p>
        </div>
      </div>
    </aside>
  );
}
