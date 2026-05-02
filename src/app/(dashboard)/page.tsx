'use client';

import { usePortfolio } from '@/hooks/usePortfolio';
import { PortfolioSummaryCard } from '@/components/dashboard/PortfolioSummaryCard';
import { calculateReinvestmentOpportunities, type ReinvestmentSuggestion } from '@/lib/finance/calculator';
import { ReinvestmentSuggestions as ReinvestmentUI } from '@/components/dashboard/ReinvestmentSuggestions';
import { useWatchlist } from '@/hooks/useWatchlist';
import { useMemo } from 'react';
import { MarketOverviewTable } from '@/components/dashboard/MarketOverviewTable';
import { Eye, Sparkles, LayoutDashboard, TrendingUp } from 'lucide-react';

export default function DashboardOverview() {
  const { summary, pnlResults, isLoading } = usePortfolio();
  const { data: watchlistData } = useWatchlist();
  
  const watchlist = Array.isArray(watchlistData) ? watchlistData : [];
  const watchlistTickers = watchlist.map(w => w.ticker);
  
  const suggestions = useMemo(() => {
    if (!pnlResults || pnlResults.length === 0 || !watchlist || watchlist.length === 0) return [];
    
    const mockWatchlistForCalc = watchlist.map(w => ({
      ticker: w.ticker,
      sentimentScore: 70, 
      keyMetrics: { peRatio: 15 } as any, 
      currentPrice: 100, 
      sma50: 90, 
    }));
    
    return calculateReinvestmentOpportunities(pnlResults, mockWatchlistForCalc);
  }, [pnlResults, watchlist]);

  const totalGain = summary?.totalUnrealizedPnlPct || 0;

  return (
    <div className="flex flex-col gap-10 pb-12">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 rounded-xl bg-[var(--accent-blue)]/10 border border-[var(--accent-blue)]/20">
              <LayoutDashboard size={22} className="text-[var(--accent-blue)]" />
            </div>
            <div>
              <h1 className="text-3xl font-display font-bold text-[var(--text-primary)] tracking-tight">
                Dashboard
              </h1>
            </div>
          </div>
          <p className="text-[var(--text-muted)] text-sm ml-1">
            ติดตามมูลค่าและวิเคราะห์ผลตอบแทนของคุณแบบ Real-time
          </p>
        </div>
        
        {/* Quick Stats Pills */}
        <div className="hidden md:flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border)]">
            <TrendingUp size={16} className={totalGain >= 0 ? 'text-[var(--accent-green)]' : 'text-[var(--accent-red)]'} />
            <span className="text-sm font-medium text-[var(--text-muted)]">ผลตอบแทนรวม</span>
            <span className={`text-sm font-bold font-display ${totalGain >= 0 ? 'text-[var(--accent-green)]' : 'text-[var(--accent-red)]'}`}>
              {totalGain >= 0 ? '+' : ''}{totalGain.toFixed(2)}%
            </span>
          </div>
        </div>
      </div>

      {/* Portfolio Summary */}
      <section>
        <PortfolioSummaryCard 
          summary={summary} 
          positions={pnlResults} 
          isLoading={isLoading} 
        />
      </section>

      {/* Market Watch - Full Width */}
      <section className="flex flex-col gap-5">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-[var(--accent-blue)]/10">
            <Eye size={18} className="text-[var(--accent-blue)]" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              รายการที่น่าสนใจ
            </h2>
            <p className="text-xs text-[var(--text-muted)]">Market Watch</p>
          </div>
        </div>
        <MarketOverviewTable tickers={watchlistTickers.length > 0 ? watchlistTickers : ['AAPL', 'MSFT', 'NVDA', 'TSLA', 'BTCUSD']} />
      </section>

      {/* AI Suggestions - Full Width at Bottom */}
      <section className="flex flex-col gap-5">
        {!isLoading && suggestions.length > 0 ? (
          <ReinvestmentUI suggestions={suggestions} />
        ) : (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] p-8 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[var(--bg-tertiary)] mb-4">
              <Sparkles size={24} className="text-[var(--text-muted)]" />
            </div>
            <h3 className="font-semibold text-[var(--text-primary)] mb-1">AI ยังไม่มีคำแนะนำ</h3>
            <p className="text-sm text-[var(--text-muted)]">
              เมื่อพอร์ตของคุณมีหุ้นที่กำไรเกิน 30% AI จะแนะนำโอกาสในการย้ายกำไร
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
