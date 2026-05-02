'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, PieChart, ClipboardList, Bookmark, Sparkles, Menu, X, Sun, Moon, LogOut, User, BarChart2 } from 'lucide-react';
import { useState } from 'react';
import { useUIStore } from '@/stores/uiStore';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { appToast as toast } from '@/store/useNotificationStore';

const NAV_ITEMS = [
  { href: '/', label: 'หน้าหลัก', icon: LayoutDashboard },
  { href: '/portfolio', label: 'พอร์ต', icon: PieChart },
  { href: '/transactions', label: 'ธุรกรรม', icon: ClipboardList },
  { href: '/watchlist', label: 'Watchlist', icon: Bookmark },
  { href: '/ai-assistant', label: 'AI', icon: Sparkles },
];

export function MobileNav() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { theme, setTheme } = useUIStore();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    toast.success('ออกจากระบบสำเร็จ');
    router.replace('/login');
    setDrawerOpen(false);
  }

  return (
    <>
      {/* Mobile Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-[200] md:hidden bg-[var(--bg-secondary)] border-t border-[var(--border)] safe-area-bottom">
        <div className="flex items-center justify-around px-2 py-2">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-200 min-w-[52px]"
              >
                <div className={`p-1.5 rounded-xl transition-all duration-200 ${isActive ? 'bg-[var(--accent-blue)]/15' : ''}`}>
                  <Icon
                    size={22}
                    className={`transition-colors ${isActive ? 'text-[var(--accent-blue)]' : 'text-[var(--text-muted)]'}`}
                  />
                </div>
                <span className={`text-[10px] font-semibold transition-colors ${isActive ? 'text-[var(--accent-blue)]' : 'text-[var(--text-muted)]'}`}>
                  {label}
                </span>
              </Link>
            );
          })}

          {/* More button */}
          <button
            onClick={() => setDrawerOpen(true)}
            className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl min-w-[52px]"
          >
            <div className="p-1.5 rounded-xl">
              <Menu size={22} className="text-[var(--text-muted)]" />
            </div>
            <span className="text-[10px] font-semibold text-[var(--text-muted)]">เพิ่มเติม</span>
          </button>
        </div>
      </nav>

      {/* Drawer Overlay */}
      {drawerOpen && (
        <>
          <div
            className="fixed inset-0 z-[300] bg-black/50 backdrop-blur-sm md:hidden"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="fixed bottom-0 left-0 right-0 z-[400] md:hidden bg-[var(--bg-secondary)] rounded-t-3xl border-t border-[var(--border)] shadow-2xl animate-in slide-in-from-bottom duration-300">
            {/* Drawer Handle */}
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-10 h-1 rounded-full bg-[var(--border)]" />
            </div>

            {/* Drawer Header */}
            <div className="flex items-center justify-between px-6 py-3 border-b border-[var(--border)]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--accent-blue)] to-indigo-600 flex items-center justify-center shadow-lg">
                  <BarChart2 size={18} className="text-white" />
                </div>
                <div>
                  <p className="font-bold text-sm text-[var(--text-primary)]">SmartPort</p>
                  <p className="text-[10px] text-[var(--accent-blue)] font-bold uppercase">Pro AI</p>
                </div>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-[var(--bg-tertiary)]"
              >
                <X size={16} className="text-[var(--text-muted)]" />
              </button>
            </div>

            {/* Drawer Items */}
            <div className="px-4 py-4 space-y-1">
              {/* Theme toggle */}
              <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-[var(--bg-tertiary)]">
                <span className="text-sm font-semibold text-[var(--text-primary)]">โหมดสี</span>
                <button
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-[var(--bg-secondary)] border border-[var(--border)]"
                >
                  {theme === 'dark' ? <Sun size={18} className="text-[var(--accent-gold)]" /> : <Moon size={18} className="text-[var(--accent-blue)]" />}
                </button>
              </div>

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[var(--accent-red)] hover:bg-[var(--accent-red)]/10 transition-colors"
              >
                <LogOut size={18} />
                <span className="text-sm font-semibold">ออกจากระบบ</span>
              </button>
            </div>

            {/* Safe area bottom padding */}
            <div className="h-safe-area-inset-bottom pb-4" />
          </div>
        </>
      )}
    </>
  );
}
