'use client';

import type { PnLResult } from '@/lib/finance/calculator';
import type { PortfolioSummary } from '@/types/finance.types';
import { PortfolioAreaChart } from '@/components/charts/PortfolioAreaChart';
import { CardSkeleton } from '@/components/shared/LoadingSkeleton';
import type { PolygonCandle } from '@/types/api.types';

interface PortfolioSummaryCardProps {
  summary: PortfolioSummary | null;
  positions: PnLResult[];
  isLoading: boolean;
  candles?: PolygonCandle[];
}

function fmt(n: number, prefix = '$') {
  return `${prefix}${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function pctFmt(n: number) {
  return `${n >= 0 ? '+' : '-'}${Math.abs(n).toFixed(2)}%`;
}

export function PortfolioSummaryCard({ summary, positions, isLoading, candles = [] }: PortfolioSummaryCardProps) {
  if (isLoading) return <CardSkeleton />;

  if (!summary) {
    return (
      <div className="summary-card card">
        <p className="text-muted text-center">ยังไม่มีข้อมูลพอร์ต</p>
      </div>
    );
  }

  const isUp = summary.totalUnrealizedPnl >= 0;
  const isDayUp = summary.dayPnl >= 0;

  return (
    <div className="summary-card card">
      <div className="summary-top">
        <div className="summary-main">
          <span className="summary-label-sm">มูลค่าพอร์ตรวม</span>
          <div className="summary-value">{fmt(summary.totalValueUsd)}</div>
          <div className={`summary-pnl ${isUp ? 'positive' : 'negative'}`}>
            {isUp ? '▲' : '▼'} {fmt(summary.totalUnrealizedPnl)} ({pctFmt(summary.totalUnrealizedPnlPct)})
          </div>
        </div>

        <div className="summary-stats">
          <div className="stat-item">
            <span className="stat-label">กำไร/ขาดทุนวันนี้</span>
            <span className={`stat-value ${isDayUp ? 'positive' : 'negative'}`}>
              {isDayUp ? '+' : ''}{fmt(summary.dayPnl)} ({pctFmt(summary.dayPnlPct)})
            </span>
          </div>
          <div className="stat-item">
            <span className="stat-label">กำไรที่ปิดแล้ว</span>
            <span className={`stat-value ${summary.totalRealizedPnl >= 0 ? 'positive' : 'negative'}`}>
              {fmt(summary.totalRealizedPnl)}
            </span>
          </div>
          <div className="stat-item">
            <span className="stat-label">ต้นทุนรวม</span>
            <span className="stat-value">{fmt(summary.totalCostUsd)}</span>
          </div>
        </div>
      </div>

      {candles.length > 0 && (
        <div className="summary-chart">
          <PortfolioAreaChart candles={candles} height={100} />
        </div>
      )}

      {/* Allocation bar */}
      {summary.allocation.length > 0 && (
        <div className="allocation-bar-wrapper">
          <span className="alloc-label">การกระจายพอร์ต</span>
          <div className="allocation-bar">
            {summary.allocation.slice(0, 8).map((a, i) => (
              <div
                key={a.ticker}
                className="alloc-segment"
                style={{
                  width: `${a.pct}%`,
                  background: `hsl(${(i * 47) % 360}, 85%, 50%)`,
                }}
                title={`${a.ticker}: ${a.pct.toFixed(1)}%`}
              />
            ))}
          </div>
          <div className="alloc-legend">
            {summary.allocation.slice(0, 6).map((a, i) => (
              <span key={a.ticker} className="legend-item">
                <span className="legend-dot" style={{ background: `hsl(${(i * 47) % 360}, 85%, 50%)` }} />
                {a.ticker} {a.pct.toFixed(1)}%
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
