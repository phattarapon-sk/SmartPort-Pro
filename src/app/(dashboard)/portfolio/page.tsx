'use client';

import { usePortfolio } from '@/hooks/usePortfolio';
import { PortfolioSummaryCard } from '@/components/dashboard/PortfolioSummaryCard';
import { HoldingsTable } from '@/components/dashboard/HoldingsTable';
import { PerformanceLineChart } from '@/components/charts/PerformanceLineChart';
import { PortfolioPieChart } from '@/components/charts/PortfolioPieChart';
import { useMemo } from 'react';

export default function PortfolioPage() {
  const { summary, pnlResults, monthlyPnL, isLoading } = usePortfolio();

  const growthData = useMemo(() => {
    return (monthlyPnL || []).map(m => ({
      name: m.month,
      equity: m.equity,
      cost: m.cost
    }));
  }, [monthlyPnL]);

  const allocationData = (summary?.allocation || []).map(a => ({
    name: a.ticker,
    value: a.value
  }));

  return (
    <div className="flex flex-col gap-8 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-[var(--text-primary)] mb-2">พอร์ตการลงทุน</h1>
          <p className="text-[var(--text-muted)]">รายละเอียดและผลตอบแทนเชิงลึกของคุณ</p>
        </div>
      </div>

      <PortfolioSummaryCard 
        summary={summary} 
        positions={pnlResults} 
        isLoading={isLoading} 
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <PerformanceLineChart data={growthData} isLoading={isLoading} />
        </div>
        <div className="h-full">
          <PortfolioPieChart data={allocationData} isLoading={isLoading} />
        </div>
      </div>

      <HoldingsTable 
        positions={pnlResults} 
        isLoading={isLoading} 
      />
    </div>
  );
}
