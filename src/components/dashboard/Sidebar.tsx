import { isTeamRole } from '@/components/auth/teamAccess';
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Activity,
  LayoutDashboard,
  Building2,
  UsersRound,
  Boxes,
  Trash2,
  Star,
  LifeBuoy,
  HandCoins,
  FileSignature,
  Receipt,
  ReceiptEuro,
  ReceiptText,
  Contact,
  ChartNoAxesColumn,
  ChartPie,
  MessageSquare,
  TriangleAlert,
  CircleCheckBig,
  CircleX,
  ListChecks,
  ClipboardList,
  FileSearch,
  CalendarClock,
  CalendarRange,
  Sparkles,
  Bot,
  BookOpen,
  CalendarDays,
  Instagram,
  UserRoundX,
  Wrench,
  Trophy,
  Settings2,
  TicketCheck,
  Clock,
  BellRing,
  ChevronDown,
  MoreHorizontal,
  Lock,
  Facebook as FacebookIcon,
  Globe,
  Music2,
  Twitter as TwitterIcon,
  Share2,
  Search,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';
import { OPEN_GLOBAL_SEARCH } from '@/components/layout/GlobalSearch';
import { BrandMark } from '@/components/layout/BrandMark';
import { isSuperAdminEmail, fetchLateCountToday } from '@/services/workHoursV2Service';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useSidebarConfig } from '@/hooks/useSidebarConfig';


// Sidebar sections; labels must match menuItems (and Settings show/hide labels).
const SIDEBAR_GROUP: Record<string, string> = {
  'Dashboard': 'Work', 'Work Hours': 'Work', 'Work Hours Admin': 'Work', 'My Orders': 'Work', 'Active Orders': 'Work',
  'Completed': 'Work', 'Cancelled': 'Work', 'Complaints': 'Work', 'Google Deletion': 'Work', 'Reviews': 'Work', 'Deleted': 'Work',
  'Monthly Packages': 'Sales', 'Yearly Packages': 'Sales', 'Proposals': 'Sales', 'Offers': 'Sales', 'Inventory': 'Sales', 'Rankings': 'Sales',
  'Invoices': 'Finance', 'Invoice Sent': 'Finance', 'Invoice Paid': 'Finance', 'Invoice Status': 'Finance', 'Reminders': 'Finance', 'Invoice Audit Log': 'Finance',
  'Clients': 'Clients', 'Companies': 'Clients', 'Client Portal Activity': 'Clients', 'Support': 'Clients', 'Customer Tickets': 'Clients', 'Tech Support': 'Clients',
  'Team Chat': 'Team', 'User Management': 'Team', 'Analytics': 'Team', 'User Statistics': 'Team',
  'Settings': 'Settings',
};
const SIDEBAR_GROUP_ORDER = ['Work', 'Sales', 'Finance', 'Clients', 'Team', 'Other', 'Settings'];

// Shared across page changes so the counters aren't re-fetched on every click.
const SIDEBAR_COUNT_TTL = 60_000;
const sidebarCountCache: { tickets?: { at: number; value: number }; late?: { at: number; value: number } } = {};
const Sidebar = () => {
  const location = useLocation();
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try { return localStorage.getItem('sidebar_collapsed') === '1'; } catch { return false; }
  });
  const toggleCollapsed = () => {
    setCollapsed((c) => {
      try { localStorage.setItem('sidebar_collapsed', c ? '0' : '1'); } catch { /* ignore */ }
      return !c;
    });
  };
  const [unreadSupportCount, setUnreadSupportCount] = useState(0);
  const [openTicketCount, setOpenTicketCount] = useState(0);
  const [lateWhCount, setLateWhCount] = useState(0);
  const isSuper = isSuperAdminEmail((user as any)?.email);

  const isAdmin = user?.role === 'admin';
  const isAdminOrAgent = user?.role === 'admin' || user?.role === 'agent';

  // Live clock for Sarajevo time
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch unread support notifications count for admins/agents
  useEffect(() => {
    if (!isAdminOrAgent || !user?.id) return;

    const fetchUnreadSupportCount = async () => {
      const { count, error } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('read', false)
        .like('action_url', '/support/%');

      if (error) {
        console.error("Error fetching unread support count:", error);
        setUnreadSupportCount(0);
      } else {
        setUnreadSupportCount(count ?? 0);
      }
    };

    fetchUnreadSupportCount();

    // Fallback: listen for manual "notifications changed" events
    const handleNotificationsChanged = () => fetchUnreadSupportCount();
    window.addEventListener("notifications:changed", handleNotificationsChanged);

    // Real-time subscription for notifications changes
    const channel = supabase
      .channel(`support-notifications-sidebar-${user.id}`)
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
  }, [isAdminOrAgent, user?.id]);

  // Fetch open customer tickets count
  useEffect(() => {
    if (!isAdminOrAgent) return;

    const fetchOpenTickets = async (force = false) => {
      if (!force && sidebarCountCache.tickets && Date.now() - sidebarCountCache.tickets.at < SIDEBAR_COUNT_TTL) {
        setOpenTicketCount(sidebarCountCache.tickets.value);
        return;
      }
      const { count, error } = await supabase
        .from('customer_tickets')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'open');

      if (!error) {
        sidebarCountCache.tickets = { at: Date.now(), value: count ?? 0 };
        setOpenTicketCount(count ?? 0);
      }
    };

    fetchOpenTickets();

    const ticketChannel = supabase
      .channel('customer-tickets-sidebar')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'customer_tickets' }, () => {
        fetchOpenTickets(true);
      })
      .subscribe();

    return () => {
      ticketChannel.unsubscribe();
    };
  }, [isAdminOrAgent]);

  // Late work-hours submissions count for super admin
  useEffect(() => {
    if (!isSuper) return;
    let cancelled = false;
    const tick = (force = false) => {
      const hit = sidebarCountCache.late;
      if (!force && hit && Date.now() - hit.at < SIDEBAR_COUNT_TTL) { setLateWhCount(hit.value); return; }
      fetchLateCountToday().then(c => { sidebarCountCache.late = { at: Date.now(), value: c }; if (!cancelled) setLateWhCount(c); }).catch(() => {});
    };
    tick();
    const interval = setInterval(() => tick(true), 5 * 60 * 1000);
    return () => { cancelled = true; clearInterval(interval); };
  }, [isSuper]);

  // Define sidebar items with role restrictions
  const menuItems = [
    { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['admin', 'agent', 'user'] },
    { href: '/work-hours', icon: Clock, label: 'Work Hours', roles: ['admin', 'agent'] },
    { href: '/admin/work-hours', icon: CalendarClock, label: 'Work Hours Admin', roles: ['admin', 'agent', 'user'], superAdminOnly: true, showWhAdminBadge: true },
    { href: '/admin/client-activity', icon: Activity, label: 'Client Portal Activity', roles: ['admin', 'agent'] },
    { href: '/monthly-packages', icon: CalendarRange, label: 'Monthly Packages', roles: ['admin', 'agent'] },
    { href: '/monthly-invoice-status', icon: ClipboardList, label: 'Invoice Status', roles: ['admin', 'agent'] },
    { href: '/reminders', icon: BellRing, label: 'Reminders', roles: ['admin', 'agent'] },
    { href: '/user-management', icon: UsersRound, label: 'User Management', roles: ['admin'] },
    { href: '/support', icon: LifeBuoy, label: 'Support', roles: ['admin', 'agent', 'user'], showBadge: true },
    { href: '/customer-tickets', icon: TicketCheck, label: 'Customer Tickets', roles: ['admin', 'agent'], showTicketBadge: true },
    { href: '/tech-support', icon: Wrench, label: 'Tech Support', roles: ['admin', 'agent'] },
    { href: '/active-orders', icon: ListChecks, label: 'My Orders', roles: ['user'] },
    { href: '/active-orders', icon: ListChecks, label: 'Active Orders', roles: ['admin', 'agent'] },
    { href: '/invoice-sent', icon: ReceiptText, label: 'Invoice Sent', roles: ['admin', 'agent'] },
    { href: '/invoice-paid', icon: ReceiptEuro, label: 'Invoice Paid', roles: ['admin', 'agent'] },
    { href: '/invoices', icon: Receipt, label: 'Invoices', roles: ['admin', 'agent'] },
    { href: '/admin/invoice-audit', icon: FileSearch, label: 'Invoice Audit Log', roles: ['admin', 'agent', 'user'], superAdminOnly: true },
    { href: '/proposals', icon: FileSignature, label: 'Proposals', roles: ['admin', 'agent'] },
    { href: '/offers', icon: HandCoins, label: 'Offers', roles: ['admin', 'agent'] },
    
    { href: '/google-deletion', icon: UserRoundX, label: 'Google Deletion', roles: ['admin', 'agent'] },
    { href: '/complaints', icon: TriangleAlert, label: 'Complaints', roles: ['admin', 'agent'] },
    { href: '/completed', icon: CircleCheckBig, label: 'Completed', roles: ['admin', 'agent'] },
    { href: '/cancelled', icon: CircleX, label: 'Cancelled', roles: ['admin', 'agent'] },
    { href: '/reviews', icon: Star, label: 'Reviews', roles: ['admin', 'agent', 'user'] },
    { href: '/companies', icon: Building2, label: 'Companies', roles: ['admin', 'agent'] },
    { href: '/clients', icon: Contact, label: 'Clients', roles: ['admin', 'agent'] },
    { href: '/inventory', icon: Boxes, label: 'Inventory', roles: ['admin', 'agent'] },
    { href: '/rankings', icon: Trophy, label: 'Rankings', roles: ['admin', 'agent'] },
    { href: '/analytics', icon: ChartNoAxesColumn, label: 'Analytics', roles: ['admin', 'agent'] },
    { href: '/user-statistics', icon: ChartPie, label: 'User Statistics', roles: ['admin', 'agent'] },
    { href: '/settings', icon: Settings2, label: 'Settings', roles: ['admin'] },
    { href: '/deleted', icon: Trash2, label: 'Deleted', roles: ['admin'] },
    { href: '/yearly-packages', icon: CalendarDays, label: 'Yearly Packages', roles: ['admin', 'agent'] },
    {
      href: "/team-collaboration",
      icon: MessageSquare,
      label: "Team Chat",
      roles: ["admin", "agent"]
    }
  ];

  const { isHidden, ready: sidebarReady } = useSidebarConfig();

  // Filter sidebar items based on user role
  const roleFilteredItems = menuItems.filter(item => {
    if (!user || !user.role) return false;
    if (!isTeamRole(user.role)) return false;
    // Until saved sidebar choices are known, show only entries that can't be hidden
    if (!sidebarReady && !['Dashboard', 'Settings'].includes(item.label)) return false;
    return item.roles.includes(user.role);
  });

  // Split into main and "more" items
  const mainItems = roleFilteredItems
    .filter(item => !isHidden(item.label))
    .map((item, i) => ({ item, i }))
    .sort((a, b) => (SIDEBAR_GROUP_ORDER.indexOf(SIDEBAR_GROUP[a.item.label] ?? 'Other') - SIDEBAR_GROUP_ORDER.indexOf(SIDEBAR_GROUP[b.item.label] ?? 'Other')) || a.i - b.i)
    .map(({ item }) => item);
  const moreItems = roleFilteredItems.filter(item => isHidden(item.label));

  // Auto-expand "More..." if active route is inside it
  const [moreOpen, setMoreOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState<boolean | null>(null);
  const activeInMore = moreItems.some(item => 
    location.pathname === item.href || 
    (item.href !== '/dashboard' && item.href !== '/active-orders' && location.pathname.startsWith(item.href)) ||
    (item.href === '/active-orders' && location.pathname.startsWith('/active-orders'))
  );

  // Social Media group
  const socialItems = [
    { href: '/social/facebook', icon: FacebookIcon, label: 'Facebook' },
    { href: '/social/abm-website', icon: Globe, label: 'ABM Website' },
    { href: '/social/instagram', icon: Instagram, label: 'Instagram' },
    { href: '/social/tiktok', icon: Music2, label: 'TikTok' },
    { href: '/social/twitter', icon: TwitterIcon, label: 'Twitter (X)' },
  ];
  const socialActive = socialItems.some(i => location.pathname.startsWith(i.href));
  const [socialOpen, setSocialOpen] = useState(false);
  useEffect(() => { if (socialActive) setSocialOpen(true); }, [socialActive]);
  const showSocialGroup = isAdminOrAgent;
  const aiHidden = isHidden('AI');
  const socialHidden = isHidden('Social Media');

  useEffect(() => {
    if (activeInMore) setMoreOpen(true);
  }, [activeInMore]);

  const renderItem = (item: typeof menuItems[0]) => {
    const Icon = item.icon;
    const isActive = location.pathname === item.href || 
      (item.href !== '/dashboard' && item.href !== '/active-orders' && location.pathname.startsWith(item.href)) ||
      (item.href === '/active-orders' && location.pathname.startsWith('/active-orders'));
    
    const showSupportBadge = item.showBadge && isAdminOrAgent && unreadSupportCount > 0;
    const showTicketBadge = (item as any).showTicketBadge && isAdminOrAgent && openTicketCount > 0;
    const showWhAdminBadge = (item as any).showWhAdminBadge && isSuper && lateWhCount > 0;
    const isLocked = (item as any).superAdminOnly && !isSuper;

    if (isLocked) {
      return (
        <div
          key={`${item.href}-${item.label}`}
          title="Restricted to authorized admins"
          aria-disabled="true"
          className="sb-item mx-3 flex items-center justify-between rounded-lg px-3 py-2 text-sm text-sidebar-foreground/40 cursor-not-allowed select-none"
        >
          <div className="flex items-center">
            <Icon className="w-5 h-5 mr-3" strokeWidth={1.75} />
            <span className="sb-label">{item.label}</span>
          </div>
          <Lock className="w-4 h-4" />
        </div>
      );
    }

    return (
      <Link
        key={`${item.href}-${item.label}`}
        to={item.href}
        title={collapsed ? item.label : undefined}
        className={cn(
          "sb-item mx-3 flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors",
          isActive && "bg-sidebar-accent text-sidebar-foreground shadow-sm ring-1 ring-sidebar-primary/30"
        )}
      >
        <div className="flex items-center">
          <Icon
            className={cn("w-[18px] h-[18px] mr-3 transition-colors", isActive ? "text-sidebar-primary" : "text-sidebar-foreground/55")}
            strokeWidth={1.75}
          />
          <span className="sb-label relative inline-block">
            {item.label}
            <span
              className={cn(
                "absolute left-0 -bottom-1 h-0.5 rounded-full bg-sidebar-primary transition-all duration-200",
                isActive ? "w-full opacity-100" : "w-0 opacity-0"
              )}
              aria-hidden="true"
            />
          </span>
        </div>
        {showSupportBadge && (
          <Badge variant="destructive" className="sb-hide h-5 min-w-[20px] px-1.5 flex items-center justify-center text-xs">
            {unreadSupportCount > 99 ? '99+' : unreadSupportCount}
          </Badge>
        )}
        {showTicketBadge && (
          <Badge variant="destructive" className="sb-hide h-5 min-w-[20px] px-1.5 flex items-center justify-center text-xs">
            {openTicketCount > 99 ? '99+' : openTicketCount}
          </Badge>
        )}
        {showWhAdminBadge && (
          <Badge
            variant="destructive"
            title={`${lateWhCount} late submission${lateWhCount === 1 ? '' : 's'} today`}
            className="sb-hide h-5 min-w-[20px] px-1.5 flex items-center justify-center text-xs animate-pulse"
          >
            {lateWhCount > 99 ? '99+' : lateWhCount}
          </Badge>
        )}
      </Link>
    );
  };

  const renderSocialGroup = () => (

              <div className="border-t border-sidebar-border mt-2">
                <button
                  onClick={() => setSocialOpen(!socialOpen)}
                  className={cn(
                    "sb-item mx-3 flex items-center justify-between w-[calc(100%-1.5rem)] rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors",
                    socialActive && "text-sidebar-foreground"
                  )}
                >
                  <div className="flex items-center">
                    <Share2 className="w-5 h-5 mr-3" />
                    <span className="sb-label">Social Media</span>
                  </div>
                  <ChevronDown className={cn("sb-hide w-4 h-4 transition-transform", socialOpen && "rotate-180")} />
                </button>
                {socialOpen && (
                  <div className="py-1 space-y-0.5">
                    {socialItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = location.pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          to={item.href}
                          title={collapsed ? item.label : undefined}
                          className={cn(
                            "sb-item mx-3 flex items-center rounded-lg pl-9 pr-3 py-1.5 text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors",
                            isActive && "bg-sidebar-accent text-sidebar-foreground"
                          )}
                        >
                          <Icon
                            className={cn("w-4 h-4 mr-3 transition-colors", isActive ? "text-sidebar-primary" : "text-sidebar-foreground/60")}
                            strokeWidth={1.75}
                          />
                          <span className="sb-label relative inline-block">
                            {item.label}
                            <span
                              className={cn(
                                "absolute left-0 -bottom-1 h-0.5 rounded-full bg-sidebar-primary transition-all duration-200",
                                isActive ? "w-full opacity-100" : "w-0 opacity-0"
                              )}
                              aria-hidden="true"
                            />
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            
  );

  const renderAiGroup = () => {
              if (!isTeamRole(user?.role)) return null;
    if (!user?.role || !['admin', 'agent', 'user'].includes(user.role)) return null;
              const aiItems = [
                ...(user?.role === 'admin' ? [{ href: '/assistant', icon: Bot, label: 'Assistant' }] : []),
                ...(user?.role === 'admin' || user?.role === 'agent' ? [{ href: '/ai-outreach', icon: Sparkles, label: 'AI Outreach' }] : []),
                { href: '/services-knowledge', icon: BookOpen, label: 'Services Knowledge' },
              ];
              const aiActive = aiItems.some((i) => location.pathname.startsWith(i.href));
              const open = aiOpen ?? aiActive;
              return (
                <div key="ai-group" data-testid="sidebar-ai-group">
                  <button
                    onClick={() => setAiOpen(!open)}
                    className={cn(
                      "sb-item mx-3 flex items-center justify-between w-[calc(100%-1.5rem)] rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors",
                      aiActive && "text-sidebar-foreground"
                    )}
                  >
                    <div className="flex items-center">
                      <Sparkles className="w-5 h-5 mr-3" />
                      <span className="sb-label">AI</span>
                    </div>
                    <ChevronDown className={cn("sb-hide w-4 h-4 transition-transform", open && "rotate-180")} />
                  </button>
                  {open && (
                    <div className="py-1 space-y-0.5">
                      {aiItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname.startsWith(item.href);
                        return (
                          <Link
                            key={item.href}
                            to={item.href}
                            title={collapsed ? item.label : undefined}
                            className={cn(
                              "sb-item mx-3 flex items-center rounded-lg pl-9 pr-3 py-1.5 text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors",
                              isActive && "bg-sidebar-accent text-sidebar-foreground"
                            )}
                          >
                            <Icon
                              className={cn("w-4 h-4 mr-3 transition-colors", isActive ? "text-sidebar-primary" : "text-sidebar-foreground/60")}
                              strokeWidth={1.75}
                            />
                            {item.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
  };

  return (
    <aside
      data-testid="crm-sidebar"
      data-collapsed={collapsed ? 'true' : 'false'}
      className={cn(
        "sticky top-0 flex h-screen shrink-0 self-start flex-col bg-sidebar border-r border-sidebar-border transition-[width] duration-200",
        collapsed ? "sidebar-collapsed w-[76px]" : "w-64"
      )}
    >
      <div className={cn("pt-5 pb-4 shrink-0", collapsed ? "px-3" : "px-5")}>
        <div className={cn("flex items-center gap-3", collapsed && "flex-col")}>
          <a
            href="https://www.mediaamarketing.com/de"
            target="_blank"
            rel="noopener noreferrer"
            title="Media Marketing"
            className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            <BrandMark />
            <span className="sb-label min-w-0 leading-tight">
              <span className="block truncate text-[15px] font-bold font-heading text-sidebar-foreground">Media Marketing</span>
              <span className="block text-[11px] font-medium uppercase tracking-wider text-sidebar-foreground/50">Team CRM</span>
            </span>
          </a>
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={cn("rounded-md p-1.5 text-sidebar-foreground/50 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors", !collapsed && "ml-auto")}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>
        <div className="sb-hide mt-4 rounded-xl bg-sidebar-accent/50 px-3 py-2 text-sidebar-foreground/60">
          <div className="font-mono text-base font-semibold text-sidebar-foreground tabular-nums">
            {currentTime.toLocaleTimeString('de-DE', { timeZone: 'Europe/Berlin' })}
          </div>
          <div className="text-[11px]">
            {currentTime.toLocaleDateString('en-US', { timeZone: 'Europe/Berlin', weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}
            {' · '}Duisburg
          </div>
        </div>
      </div>
      <div className="px-3 shrink-0">
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event(OPEN_GLOBAL_SEARCH))}
          title="Search (Ctrl K)"
          className="sb-item flex w-full items-center gap-2 rounded-lg border border-sidebar-border bg-sidebar-accent/50 px-3 py-2 text-sm text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
        >
          <Search className="h-4 w-4" />
          <span className="sb-label flex-1 text-left">Search…</span>
          <kbd className="sb-hide rounded border border-sidebar-border px-1.5 text-[10px] font-mono">Ctrl K</kbd>
        </button>
      </div>
      <nav className="mt-2 flex-1 min-h-0 overflow-y-auto pb-6">
        {roleFilteredItems.length === 0 ? (
          <div className="px-6 py-3 text-sidebar-foreground/60 text-sm">
            No menu items available
            <br />
            Role: {user?.role || 'No role'}
          </div>
        ) : (
          <>
            {(() => {
              // AI group sits where AI Outreach used to be (after Monthly Packages), so it stays visible near the top.
              const anchorIdx = mainItems.findIndex((i) => i.href === '/monthly-packages');
              const insertAt = anchorIdx >= 0 ? anchorIdx + 1 : Math.min(1, mainItems.length);
              const nodes: React.ReactNode[] = [];
              let lastGroup = '';
              mainItems.forEach((item, idx) => {
                const group = SIDEBAR_GROUP[item.label] ?? 'Other';
                if (group !== lastGroup) {
                  nodes.push(
                    <div key={`h-${group}`} className="sb-hide px-6 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/40">
                      {group}
                    </div>
                  );
                  lastGroup = group;
                }
                nodes.push(renderItem(item));
                if (idx === insertAt - 1 && !aiHidden && sidebarReady) nodes.push(<React.Fragment key="ai-group">{renderAiGroup()}</React.Fragment>);
              });
              return nodes;
            })()}


            {sidebarReady && showSocialGroup && !socialHidden && renderSocialGroup()}

            {sidebarReady && (moreItems.length > 0 || aiHidden || (showSocialGroup && socialHidden)) && (
              <div className="border-t border-sidebar-border mt-3 pt-2" data-testid="sidebar-more">
                <button
                  onClick={() => setMoreOpen(!moreOpen)}
                  className="sb-item mx-3 flex items-center justify-between w-[calc(100%-1.5rem)] rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors"
                >
                  <div className="flex items-center">
                    <MoreHorizontal className="w-5 h-5 mr-3" />
                    <span className="sb-label">More...</span>
                  </div>
                  <ChevronDown className={cn("sb-hide w-4 h-4 transition-transform", moreOpen && "rotate-180")} />
                </button>
                {moreOpen && (
                  <div className="py-1 space-y-0.5">
                    {aiHidden && renderAiGroup()}
                    {showSocialGroup && socialHidden && renderSocialGroup()}
                    {moreItems.map(renderItem)}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;
