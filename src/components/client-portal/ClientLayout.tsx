import { ReactNode, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { logPortalActivity } from "@/services/portalActivity";

import ClientHeader from "./ClientHeader";
import ClientTopNav from "./ClientTopNav";

interface ClientLayoutProps {
  children: ReactNode;
}

const ClientLayout = ({ children }: ClientLayoutProps) => {
  const { pathname } = useLocation();
  useEffect(() => { logPortalActivity("page_view", { page: pathname.replace(/[0-9a-f-]{36}/g, ":id") }); }, [pathname]);
  return (
    <div className="min-h-screen flex flex-col w-full bg-background">
      <ClientHeader />
      <ClientTopNav />
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-8 pb-24 md:pb-10">
        <div key={pathname} className="ui-page-enter">{children}</div>
      </main>
    </div>
  );
};

export default ClientLayout;
