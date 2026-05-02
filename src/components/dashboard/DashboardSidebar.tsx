'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useUIStore } from '@/stores/uiStore';
import { usePortfolio } from '@/hooks/usePortfolio';
import { useWatchlist } from '@/hooks/useWatchlist';
import {
  LayoutDashboard, TrendingUp, PieChart, ClipboardList,
  Bookmark, ChevronLeft, ChevronRight, LogOut, User,
  BarChart2, Sun, Moon, Settings, Sparkles, Bell
} from 'lucide-react';
import { appToast as toast } from '@/store/useNotificationStore';
import { useNotificationStore } from '@/store/useNotificationStore';

const NAV_ITEMS = [
  { href: '/', label: 'หน้าหลัก', icon: LayoutDashboard, id: 'home' },
  { href: '/portfolio', label: 'พอร์ต', icon: PieChart, id: 'portfolio' },
  { href: '/transactions', label: 'ธุรกรรม', icon: ClipboardList, id: 'transactions' },
  { href: '/watchlist', label: 'Watchlist', icon: Bookmark, id: 'watchlist' },
  { href: '/ai-assistant', label: 'AI Assistant', icon: Sparkles, id: 'ai' },
];

export function DashboardSidebar() {
  const unreadCount = useNotificationStore(state => state.unreadCount());
  const router = useRouter();
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar, theme, setTheme, toggleAiChat } = useUIStore();
  const { summary, isLoading: portfolioLoading } = usePortfolio();
  const { data: watchlistData } = useWatchlist();
  const [user, setUser] = useState<{ email?: string; user_metadata?: { full_name?: string } } | null>(null);

  const watchlist = Array.isArray(watchlistData) ? watchlistData : [];

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.replace('/login');
      else setUser(data.user);
    });
  }, [router]);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    toast.success('ออกจากระบบสำเร็จ');
    router.replace('/login');
  }

  const displayName = user?.user_metadata?.full_name ?? user?.email?.split('@')[0] ?? '...';
  const isDayUp = (summary?.dayPnl ?? 0) >= 0;

  return (
    <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
      {/* Sidebar Header */}
      <div className={`sidebar-logo ${sidebarCollapsed ? 'px-0 justify-center flex-col' : ''}`}>
        <div 
          className={`flex items-center gap-3 ${sidebarCollapsed ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
          onClick={sidebarCollapsed ? toggleSidebar : undefined}
          title={sidebarCollapsed ? "ขยายเมนู" : ""}
        >
          <div className="logo-icon bg-gradient-to-br from-[var(--accent-blue)] to-indigo-600 shadow-lg shadow-blue-500/20">
            <BarChart2 size={20} className="text-white" />
          </div>
          {!sidebarCollapsed && (
            <div className="flex flex-col">
              <span className="font-bold text-sm tracking-tight text-[var(--text-primary)]">SmartPort</span>
              <span className="text-[10px] text-[var(--accent-blue)] font-bold uppercase tracking-widest">Pro AI</span>
            </div>
          )}
        </div>
        {!sidebarCollapsed && (
          <button 
            className="sidebar-toggle-btn" 
            onClick={toggleSidebar} 
            title="พับเมนู"
          >
            <ChevronLeft size={14} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 px-3 py-2 space-y-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon, id }) => (
          <Link
            key={href}
            href={href}
            className={`nav-item-new ${pathname === href ? 'active' : ''}`}
            title={sidebarCollapsed ? label : ''}
          >
            <div className={`relative flex items-center justify-center ${sidebarCollapsed ? 'w-full h-full' : ''}`}>
              <Icon size={20} className={pathname === href ? 'text-[var(--accent-blue)]' : 'text-[var(--text-muted)]'} />
              {id === 'notifications' && unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[var(--accent-red)] rounded-full border-2 border-[var(--bg-secondary)]" />
              )}
            </div>
            {!sidebarCollapsed && (
              <span className="font-medium flex-1 flex items-center justify-between">
                {label}
                {id === 'notifications' && unreadCount > 0 && (
                  <span className="text-[10px] bg-[var(--accent-red)] text-white px-2 py-0.5 rounded-full font-bold">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </span>
            )}
            {pathname === href && !sidebarCollapsed && id !== 'notifications' && (
              <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[var(--accent-blue)] shadow-[0_0_8px_var(--accent-blue)]" />
            )}
          </Link>
        ))}
      </div>

      {/* Sidebar Footer */}
      <div className="mt-auto border-t border-[var(--border)] p-4 space-y-4">
        {/* Theme Toggle */}
        <div className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'justify-between'} gap-2`}>
          {!sidebarCollapsed && <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">โหมดสี</span>}
          <button 
            className="w-9 h-9 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--text-muted)] transition-all duration-200" 
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        {/* User / Profile */}
        <div className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'justify-between'} gap-3`}>
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-[var(--bg-tertiary)] border border-[var(--border)] flex items-center justify-center text-[var(--text-primary)] shrink-0 overflow-hidden shadow-sm">
              <User size={18} />
            </div>
            {!sidebarCollapsed && (
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold truncate text-[var(--text-primary)]">{displayName}</span>
                <span className="text-[10px] text-[var(--text-muted)] truncate opacity-70">{user?.email}</span>
              </div>
            )}
          </div>
          {!sidebarCollapsed && (
            <button className="text-[var(--text-muted)] hover:text-[var(--accent-red)] transition-colors p-1" onClick={handleLogout} title="ออกจากระบบ">
              <LogOut size={16} />
            </button>
          )}
        </div>
        {sidebarCollapsed && (
          <button className="flex items-center justify-center w-full text-[var(--text-muted)] hover:text-[var(--accent-red)] transition-colors" onClick={handleLogout} title="ออกจากระบบ">
            <LogOut size={18} />
          </button>
        )}
      </div>
    </aside>
  );
}
