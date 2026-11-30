import { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { LayoutDashboard, Package, FileText, HelpCircle, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/ClientLanguageContext";

const navigationItems = [
  { titleKey: "nav.dashboard", url: "/client/dashboard", icon: LayoutDashboard },
  { titleKey: "nav.orders", url: "/client/orders", icon: Package },
  { titleKey: "nav.invoices", url: "/client/invoices", icon: FileText },
  { titleKey: "nav.support", url: "/client/support", icon: HelpCircle },
  { titleKey: "nav.settings", url: "/client/settings", icon: Settings },
];

/** Portal navigation: tabs under the header on desktop, a bottom bar on phones. */
const ClientTopNav = () => {
  const location = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [unreadSupportCount, setUnreadSupportCount] = useState(0);
  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + "/");

  useEffect(() => {
    if (!user?.id) return;

    const fetchUnreadSupportCount = async () => {
      const { count, error } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('read', false)
        .like('action_url', '/client/support/%');

      if (error) {
        console.error("Error fetching client unread support count:", error);
        setUnreadSupportCount(0);
      } else {
        setUnreadSupportCount(count ?? 0);
      }
    };

    fetchUnreadSupportCount();

    const handleNotificationsChanged = () => fetchUnreadSupportCount();
    window.addEventListener("notifications:changed", handleNotificationsChanged);

    const channel = supabase
      .channel(`client-support-notifications-sidebar-${user.id}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${user.id}`
      }, () => {
        fetchUnreadSupportCount();
      })
      .subscribe();

    return () => {
      window.removeEventListener("notifications:changed", handleNotificationsChanged);
      channel.unsubscribe();
    };
  }, [user?.id]);

  const renderLink = (item: typeof navigationItems[0], mobile: boolean) => {
    const title = t(item.titleKey);
    const active = isActive(item.url);
    const badge = item.url === "/client/support" && unreadSupportCount > 0;
    return (
      <NavLink
        key={item.url}
        to={item.url}
        className={cn(
          "relative flex items-center gap-2 transition-colors",
          mobile
            ? "flex-1 flex-col gap-0.5 py-2 text-[11px] font-medium"
            : "rounded-full px-4 py-1.5 text-sm font-medium",
          active
            ? mobile ? "text-primary" : "bg-primary text-primary-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground" + (mobile ? "" : " hover:bg-muted")
        )}
      >
        <item.icon className={mobile ? "h-5 w-5" : "h-4 w-4"} />
        <span>{title}</span>
        {badge && (
          <span className={cn("rounded-full bg-destructive text-destructive-foreground text-[10px] font-semibold leading-none flex items-center justify-center",
            mobile ? "absolute top-1 right-1/4 h-4 min-w-4 px-1" : "ml-1 h-5 min-w-5 px-1.5")}>
            {unreadSupportCount > 9 ? "9+" : unreadSupportCount}
          </span>
        )}
      </NavLink>
    );
  };

  return (
    <>
      <nav aria-label={t("nav.navigation")} className="hidden md:flex items-center gap-1 border-b border-border bg-card/80 backdrop-blur px-6 py-2 sticky top-16 z-20">
        {navigationItems.map((i) => renderLink(i, false))}
      </nav>
      <nav aria-label={t("nav.navigation")} className="md:hidden fixed bottom-0 inset-x-0 z-30 flex border-t border-border bg-card/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
        {navigationItems.map((i) => renderLink(i, true))}
      </nav>
    </>
  );
};

export default ClientTopNav;
