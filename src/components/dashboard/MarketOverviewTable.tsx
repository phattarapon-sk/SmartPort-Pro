'use client';

import { useQuery } from '@tanstack/react-query';
import { TrendingUp, TrendingDown, Eye, ExternalLink, MoreHorizontal, ChevronDown } from 'lucide-react';
import Link from 'next/link';

interface MarketItem {
  ticker: string;
  name: string;
  price: number;
  change: number;
  changePct: number;
  logoUrl?: string;
}

export function MarketOverviewTable({ tickers }: { tickers: string[] }) {
  const { data: items, isLoading } = useQuery<MarketItem[]>({
    queryKey: ['market-overview', tickers],
    queryFn: async () => {
      if (tickers.length === 0) return [];
      const results: MarketItem[] = [];
      await Promise.all(
        tickers.map(async (t) => {
          try {
            // Fetch 1W to ensure we have at least 2 candles for change calculation
            const res = await fetch(`/api/stock/${t}?range=1W`);
            if (res.ok) {
              const d = await res.json();
              const candles = d.candles || [];
              const current = d.currentPrice || 0;
              
              // Get the previous closing price (last candle before the current one)
              const prevPrice = candles.length > 1 ? candles[candles.length - 2].c : current;
              const change = current - prevPrice;
              const changePct = prevPrice !== 0 ? (change / prevPrice) * 100 : 0;

              results.push({
                ticker: t,
                name: d.details?.name || t,
                price: current,
                change: change,
                changePct: changePct,
                logoUrl: d.details?.branding?.icon_url || `https://logo.clearbit.com/${d.details?.homepage_url?.replace(/^https?:\/\/(www\.)?/, '') || ''}`
              });
            }
          } catch (e) {
            console.error(e);
          }
        })
      );
      return results;
    },
    enabled: tickers.length > 0,
  });

  if (isLoading) return (
    <div className="rounded-2xl overflow-hidden border border-[var(--border)] bg-[var(--bg-secondary)] shadow-xl">
      <div className="h-14 bg-[var(--bg-tertiary)]/50 border-b border-[var(--border)] animate-pulse" />
      <div className="p-4 space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-14 bg-[var(--bg-tertiary)] rounded-xl animate-pulse" />
        ))}
      </div>
    </div>
  );

  return (
    <div className="rounded-2xl overflow-hidden border border-[var(--border)] bg-[var(--bg-secondary)] shadow-xl">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[var(--border)] bg-gradient-to-r from-[var(--bg-secondary)] to-[var(--bg-tertiary)]/30">
        <div className="grid grid-cols-[1fr_90px_90px_90px_40px] items-center gap-4">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
            <div className="p-1.5 rounded-lg bg-[var(--accent-blue)]/10">
              <ChevronDown size={14} className="text-[var(--accent-blue)]" />
            </div>
            <span>หุ้นแนะนำ / Watchlist</span>
          </div>
          <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider text-right">ล่าสุด</span>
          <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider text-right">เปลี่ยนแปลง</span>
          <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider text-right">เปลี่ยน%</span>
          <div className="w-8" />
        </div>
      </div>

      {/* Rows */}
      <div className="divide-y divide-[var(--border)]/30">
        {(items ?? []).map((item, index) => {
          const isUp = item.change >= 0;
          return (
            <Link 
              key={item.ticker} 
              href={`/stock/${item.ticker}`}
              className="grid grid-cols-[1fr_90px_90px_90px_40px] items-center gap-4 px-5 py-4 hover:bg-[var(--bg-tertiary)]/60 transition-all duration-200 group border-l-4 border-transparent hover:border-[var(--accent-blue)]"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white overflow-hidden border-2 border-[var(--border)] flex items-center justify-center p-1.5 shrink-0 shadow-sm group-hover:shadow-md group-hover:border-[var(--accent-blue)]/30 transition-all">
                  <img 
                    src={`https://images.financialmodelingprep.com/symbol/${item.ticker}.png`} 
                    alt={item.ticker} 
                    className="w-full h-full object-contain"
                    onError={(e) => (e.currentTarget.src = `https://ui-avatars.com/api/?name=${item.ticker}&background=random`)}
                  />
                </div>
                <div className="flex flex-col truncate">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-[var(--text-primary)] group-hover:text-[var(--accent-blue)] transition-colors">{item.ticker}</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-muted)]/40" />
                    <span className="text-xs text-[var(--text-muted)] font-medium truncate max-w-[120px]">{item.name}</span>
                  </div>
                </div>
              </div>

              <div className="font-mono font-bold text-sm text-[var(--text-primary)] text-right tracking-tight">
                {item.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
              
              <div className={`text-right font-mono text-sm font-bold ${isUp ? 'text-[var(--accent-green)]' : 'text-[var(--accent-red)]'}`}>
                <span className="flex items-center justify-end gap-1">
                  {isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  {isUp ? '+' : ''}{item.change.toFixed(2)}
                </span>
              </div>

              <div className={`text-right`}>
                <span className={`inline-block font-mono text-xs font-bold px-3 py-1.5 rounded-lg ${isUp ? 'bg-[var(--accent-green)]/15 text-[var(--accent-green)] border border-[var(--accent-green)]/20' : 'bg-[var(--accent-red)]/15 text-[var(--accent-red)] border border-[var(--accent-red)]/20'}`}>
                  {isUp ? '+' : ''}{item.changePct.toFixed(2)}%
                </span>
              </div>

              <div className="opacity-0 group-hover:opacity-100 transition-all duration-200 flex justify-center">
                <div className="p-1.5 rounded-lg bg-[var(--bg-tertiary)] hover:bg-[var(--accent-blue)]/10 transition-colors">
                  <ExternalLink size={14} className="text-[var(--text-muted)] group-hover:text-[var(--accent-blue)]" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
      
      {(!items || items.length === 0) && (
        <div className="p-12 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[var(--bg-tertiary)] mb-4">
            <Eye size={24} className="text-[var(--text-muted)]" />
          </div>
          <p className="text-[var(--text-muted)] text-sm font-medium">
            ยังไม่มีหุ้นในรายการเฝ้าดูของคุณ
          </p>
          <p className="text-[var(--text-muted)]/60 text-xs mt-1">
            เพิ่มหุ้นที่สนใจเพื่อติดตามราคาแบบ Real-time
          </p>
        </div>
      )}
    </div>
  );
}
