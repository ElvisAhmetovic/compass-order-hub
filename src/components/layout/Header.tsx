import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronRight, Search } from "lucide-react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { useAuth } from "@/context/AuthContext";
import { UserRole } from "@/types";
import { DarkModeToggle } from "@/components/theme/DarkModeToggle";
import NotificationCenter from "@/components/notifications/NotificationCenter";
import { OPEN_GLOBAL_SEARCH } from "@/components/layout/GlobalSearch";
import { crmBreadcrumbs } from "@/lib/crmBreadcrumbs";

interface HeaderProps {
  userRole?: UserRole;
}

/** CRM top bar: breadcrumbs + page title, quick search, notifications and account. */
const Header = (_props: HeaderProps) => {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const crumbs = crmBreadcrumbs(pathname);
  const title = crumbs[crumbs.length - 1].label;
  const name = user?.full_name || user?.email || "";
  const initials = name.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase() || "?";

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-card/85 backdrop-blur-md text-card-foreground">
      <div className="flex items-center justify-between gap-4 px-6 py-3">
        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs text-muted-foreground">
            <Link to="/dashboard" className="hover:text-foreground transition-colors">Home</Link>
            {crumbs.map((c) => (
              <React.Fragment key={c.href}>
                <ChevronRight className="h-3 w-3 opacity-60" />
                <Link to={c.href} className="truncate hover:text-foreground transition-colors">{c.label}</Link>
              </React.Fragment>
            ))}
          </nav>
          <div className="truncate font-heading text-lg font-bold text-foreground">{title}</div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(OPEN_GLOBAL_SEARCH))}
            className="hidden md:flex w-56 items-center gap-2 rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-muted-foreground hover:border-primary/40 hover:text-foreground transition-colors"
          >
            <Search className="h-4 w-4" />
            <span className="flex-1 text-left">Search…</span>
            <kbd className="rounded border border-border px-1.5 text-[10px] font-mono">Ctrl K</kbd>
          </button>
          <DarkModeToggle />
          {user && (
            <>
              <NotificationCenter />
              <div className="hidden lg:flex items-center gap-2 rounded-full border border-border bg-background py-1 pl-1 pr-3" title={name}>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">{initials}</span>
                <span className="max-w-[160px] truncate text-sm font-medium text-foreground">{user.full_name || user.email}</span>
              </div>
              <LogoutButton />
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
