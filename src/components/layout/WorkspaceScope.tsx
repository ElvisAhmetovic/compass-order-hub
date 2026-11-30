import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { isPublicSitePath } from '@/lib/workspaceRoutes';

/** Applies the CRM/portal "workspace" look on <html> so dialogs and popovers get it too. */
export default function WorkspaceScope() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.documentElement.classList.toggle('workspace', !isPublicSitePath(pathname));
  }, [pathname]);
  return null;
}
