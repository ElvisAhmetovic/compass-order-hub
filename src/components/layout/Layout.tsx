
import { useLocation } from "react-router-dom";
import Header from "./Header";
import { Toaster } from "@/components/ui/toaster";
import { UserRole } from "@/types";
import GlobalNotifications from "./GlobalNotifications";
import WorkBreakBanner from "@/components/work-hours/WorkBreakBanner";

interface LayoutProps {
  children: React.ReactNode;
  userRole?: UserRole;
}

const Layout = ({ children, userRole = "admin" }: LayoutProps) => {
  const { pathname } = useLocation();
  return (
    <div className="flex-1 min-w-0 bg-background text-foreground">
      <GlobalNotifications />
      <WorkBreakBanner />
      <Header userRole={userRole} />
      <main className="px-4 md:px-6 py-6 max-w-full">
        <div key={pathname} className="ui-page-enter">{children}</div>
      </main>
      <Toaster />
    </div>
  );
};

export default Layout;
