'use client';

import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { FloatingAIChat } from '@/components/dashboard/FloatingAIChat';
import { MobileNav } from '@/components/dashboard/MobileNav';
import { useUIStore } from '@/stores/uiStore';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { sidebarCollapsed } = useUIStore();

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg-primary)]">
      <DashboardSidebar />
      <main className="flex-1 overflow-y-auto px-4 py-4 md:p-8 relative pb-24 md:pb-8">
        <div className="max-w-[1400px] mx-auto w-full">
          {children}
        </div>
        <FloatingAIChat />
      </main>
      {/* Mobile Bottom Navigation */}
      <MobileNav />
    </div>

  );
}
