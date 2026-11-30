import { logPortalActivity } from "@/services/portalActivity";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { BrandMark } from "@/components/layout/BrandMark";
import { DarkModeToggle } from "@/components/theme/DarkModeToggle";
import ClientNotificationCenter from "@/components/client-portal/ClientNotificationCenter";
import { useIsMobile } from "@/hooks/use-mobile";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useLanguage } from "@/context/ClientLanguageContext";

const ClientHeader = () => {
  const { user, logout } = useAuth();
  const isMobile = useIsMobile();
  const { t } = useLanguage();

  const initials = `${(user?.first_name || "")[0] || ""}${(user?.last_name || "")[0] || ""}`.toUpperCase() || "?";

  return (
    <header className="sticky top-0 z-30 h-14 md:h-16 border-b border-border bg-card/90 backdrop-blur px-3 md:px-6 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 md:gap-3 min-w-0 flex-1">
        <span className="hidden sm:inline-flex items-center gap-2 font-heading font-bold text-foreground mr-2"><BrandMark className="h-7 w-7" />{t('nav.clientPortal')}</span>
        <Avatar className="h-7 w-7 border border-border flex-shrink-0">
          <AvatarImage src={user?.avatar_url || undefined} alt="Profile" />
          <AvatarFallback className="text-[10px] font-semibold bg-primary/10 text-primary">
            {initials}
          </AvatarFallback>
        </Avatar>
        <span className="font-medium text-foreground text-sm md:text-base truncate">
          {isMobile 
            ? (user?.first_name || t('header.welcome').split(',')[0]) 
            : t('header.welcome', { name: user?.full_name || user?.email || '' })
          }
        </span>
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        <ClientNotificationCenter />
        <DarkModeToggle />
        <Button
          variant="ghost"
          size="sm"
          onClick={() => { window.__lovableEvents?.track?.("project.portal_logout"); logPortalActivity("logout"); setTimeout(logout, 300); }}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground px-2"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">{t('header.logout')}</span>
        </Button>
      </div>
    </header>
  );
};

export default ClientHeader;
