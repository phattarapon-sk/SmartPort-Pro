'use client';

import type { PnLResult } from '@/lib/finance/calculator';
import { ArrowUpRight, ArrowDownRight, PieChart } from 'lucide-react';

interface HoldingsTableProps {
  positions: PnLResult[];
  isLoading: boolean;
}

function fmt(n: number, prefix = '$') {
  return `${prefix}${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function HoldingsTable({ positions, isLoading }: HoldingsTableProps) {
  if (isLoading) return <div className="h-48 animate-pulse bg-[var(--bg-tertiary)] rounded-2xl" />;

  // Sort by market value
  const sorted = [...positions].sort((a, b) => b.currentValue - a.currentValue);

  return (
    <div className="card overflow-hidden p-0 border-[var(--border)] bg-[var(--bg-secondary)] shadow-lg mt-8">
      <div className="p-5 border-b border-[var(--border)] bg-[var(--bg-tertiary)]/30 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <PieChart size={18} className="text-[var(--accent-blue)]" />
          <h2 className="text-lg font-bold">สรุปหุ้นในพอร์ต (Holdings)</h2>
        </div>
        <div className="text-[10px] text-[var(--text-muted)] font-medium uppercase tracking-widest">
          Total {sorted.length} Assets
        </div>
      </div>
      
      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-[var(--text-muted)] border-b border-[var(--border)] bg-[var(--bg-tertiary)]/10">
              <th className="px-6 py-4 font-bold text-left uppercase tracking-tighter text-[10px]">Symbol</th>
              <th className="px-6 py-4 font-bold text-right uppercase tracking-tighter text-[10px]">Qty</th>
              <th className="px-6 py-4 font-bold text-right uppercase tracking-tighter text-[10px]">Avg Cost</th>
              <th className="px-6 py-4 font-bold text-right uppercase tracking-tighter text-[10px]">Current Price</th>
              <th className="px-6 py-4 font-bold text-right uppercase tracking-tighter text-[10px]">Market Value</th>
              <th className="px-6 py-4 font-bold text-right uppercase tracking-tighter text-[10px]">P/L (%)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]/50">
            {sorted.map((pos) => {
              const isProfit = pos.unrealizedPnl >= 0;
              // Simple logic to get current price by dividing currentValue by totalShares
              const currentPrice = pos.totalShares > 0 ? pos.currentValue / pos.totalShares : 0;
              
              return (
                <tr key={pos.ticker} className="hover:bg-[var(--bg-tertiary)]/40 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center border border-[var(--border)] overflow-hidden group-hover:scale-110 transition-transform">
                        <img 
                          src={`https://images.financialmodelingprep.com/symbol/${pos.ticker}.png`} 
                          alt={pos.ticker}
                          className="w-full h-full object-contain p-1"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            const parent = e.currentTarget.parentElement;
                            if (parent) {
                              parent.classList.add('bg-[var(--bg-tertiary)]');
                              parent.innerHTML = `<span class="text-[10px] font-bold text-[var(--accent-blue)]">${pos.ticker.slice(0, 3)}</span>`;
                            }
                          }}
                        />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-[var(--text-primary)]">{pos.ticker}</span>
                        <span className="text-[10px] text-[var(--text-muted)]">Equity</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right font-medium">
                    {pos.totalShares.toLocaleString(undefined, { maximumFractionDigits: 8 })}
                  </td>
                  <td className="px-6 py-4 text-right font-mono text-[var(--text-muted)]">
                    {fmt(pos.wac)}
                  </td>
                  <td className="px-6 py-4 text-right font-mono font-bold">
                    {fmt(currentPrice)}
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-[var(--text-primary)]">
                    {fmt(pos.currentValue)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className={`inline-flex flex-col items-end ${isProfit ? 'text-[var(--accent-green)]' : 'text-[var(--accent-red)]'}`}>
                      <span className="font-bold flex items-center gap-1">
                        {isProfit ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                        {fmt(pos.unrealizedPnl)}
                      </span>
                      <span className="text-[10px] font-bold opacity-80">
                        {isProfit ? '+' : ''}{pos.unrealizedPnlPct.toFixed(2)}%
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-[var(--text-muted)]">
                   ไม่พบหุ้นในพอร์ตของคุณในขณะนี้
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
