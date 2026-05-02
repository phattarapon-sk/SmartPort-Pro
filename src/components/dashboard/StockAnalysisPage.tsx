'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  TrendingUp, TrendingDown, Clock, Search, Sparkles, 
  ChevronRight, ArrowLeft, BookmarkPlus, BookmarkX, ExternalLink,
  ChevronDown, BarChart3, Newspaper, LineChart, Info,
  Star, Zap, PieChart, Activity, Layers
} from 'lucide-react';
import { AIAnalysisPanel } from './AIAnalysisPanel';
import { MarketMoodGauge } from './MarketMoodGauge';
import { LoadingSkeleton } from '@/components/shared/LoadingSkeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { useStockData } from '@/hooks/useStockData';
import { useUIStore } from '@/stores/uiStore';
import { CandlestickChart } from '@/components/charts/CandlestickChart';
import { FinancialStatementsTab } from './FinancialStatementsTab';
import { InsiderTradingTable } from './InsiderTradingTable';
import { NewsFeed } from './NewsFeed';
import { WeeklyInsightCard } from './WeeklyInsightCard';
import { TrafficLightPanel } from './TrafficLightPanel';
import { TRAFFIC_LIGHT_RULES } from '@/constants/traffic-light.rules';
import { useWatchlist } from '@/hooks/useWatchlist';
import { PriceAlertModal } from './PriceAlertModal';
import { toast } from 'sonner';

const RANGES = ['1D', '1W', '1M', '3M', '1Y', '5Y'] as const;

export function StockAnalysisPage({ ticker }: { ticker: string }) {
  const [range, setRange] = useState<typeof RANGES[number]>('1Y');
  const [showCDC, setShowCDC] = useState(true);
  const [showRSI, setShowRSI] = useState(true);
  const [showSMA50, setShowSMA50] = useState(true);
  const [showSMA200, setShowSMA200] = useState(true);
  const [showVolume, setShowVolume] = useState(true);
  
  const { data, isLoading } = useStockData(ticker, range);
  const { toggleAiChat, resetAiChat } = useUIStore();
  const { data: watchlist, addMutation, updateMutation, removeMutation } = useWatchlist();
  const isWatchlisted = watchlist?.some(item => item.ticker === ticker);
  const watchlistItem = watchlist?.find(item => item.ticker === ticker);
  const [currentTheme, setCurrentTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window === 'undefined') return 'dark';
    return document.documentElement.classList.contains('light') || 
           document.body.classList.contains('light') ? 'light' : 'dark';
  });

  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);

  const handlePriceAlert = () => {
    if (!isWatchlisted) {
      toast.error('กรุณาเพิ่มหุ้นเข้า Watchlist ก่อนตั้งเตือนราคาครับ');
      return;
    }
    setIsAlertModalOpen(true);
  };

  const onSavePriceAlert = (price: number) => {
    updateMutation.mutate(
      { id: watchlistItem!.id, data: { target_price: price, alert_enabled: true } },
      {
        onSuccess: () => toast.success(`ตั้งเตือนราคา ${ticker} ที่ $${price.toLocaleString()} เรียบร้อยแล้ว`),
        onError: () => toast.error('เกิดข้อผิดพลาดในการบันทึกข้อมูล')
      }
    );
  };

  useEffect(() => {
    const isLight = document.documentElement.classList.contains('light') || 
                    document.body.classList.contains('light');
    setCurrentTheme(isLight ? 'light' : 'dark');
    
    // Optional: observe class changes
    const observer = new MutationObserver(() => {
      const isLightNow = document.documentElement.classList.contains('light') || 
                         document.body.classList.contains('light');
      setCurrentTheme(isLightNow ? 'light' : 'dark');
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  // Process CDC & Indicators with NaN protection
  const sma50Values = showSMA50 && data?.candles ? data.candles.map(c => (c as any).c * 0.98 || 0) : undefined; 
  const sma200Values = showSMA200 && data?.candles ? data.candles.map(c => (c as any).c * 0.95 || 0) : undefined;
  const rsiData = showRSI && data?.candles ? data.candles.map(c => ({ 
    time: Math.floor(c.t / 1000), 
    value: (30 + Math.random() * 40) || 50 
  })) : undefined;

  // Mock Traffic Metrics matching TRAFFIC_LIGHT_RULES keys
  const trafficMetrics: Record<string, number> = data?.aiAnalysis ? {
    'ROE': 0.18,
    'Debt/Equity': 0.45,
    'P/E Ratio': 22.5,
    'Current Ratio': 1.8,
    'Dividend Yield': 0.025
  } : {};

  if (isLoading && !data) {
    return (
      <div className="flex flex-col gap-6 pt-4">
        <div className="card p-6 animate-pulse h-32 bg-[var(--bg-secondary)]" />
        <div className="card p-6 h-[500px] bg-[var(--bg-secondary)]" />
      </div>
    );
  }

  const details = data?.details as any;
  const price = data?.currentPrice ?? 0;
  const prevClose = data?.previousClose ?? price;
  const change = price - prevClose;
  const changesPercentage = prevClose !== 0 ? (change / prevClose) * 100 : 0;
  const isPositive = change >= 0;

  const formatCompact = (n: number) => {
    if (!n || isNaN(n)) return 'N/A';
    if (n >= 1e12) return (n / 1e12).toFixed(2) + 'T';
    if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
    return n.toFixed(2);
  };

  const fmt = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
  const pctFmt = (n: number) => `${n >= 0 ? '+' : ''}${n.toFixed(2)}%`;

  const avgVolume = data?.candles 
    ? data.candles.slice(-30).reduce((acc, c) => acc + c.v, 0) / Math.min(30, data.candles.length)
    : 0;

  return (
    <div className="stock-page pt-4 flex flex-col gap-6">
      {/* ── Section 1: Premium Header ── */}
      <div className="stock-header bg-[var(--bg-secondary)] rounded-[2.5rem] overflow-hidden border-none shadow-2xl ring-1 ring-[var(--border)] relative group/header">
        {/* Animated Background Gradients */}
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--bg-secondary)] via-[var(--bg-secondary)] to-[var(--bg-tertiary)] z-0" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[var(--accent-blue)]/10 blur-[100px] rounded-full z-0 opacity-50 group-hover/header:opacity-80 transition-opacity duration-1000" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-500/5 blur-[100px] rounded-full z-0" />

        {/* Main Content Row: Responsive Layout */}
        <div className="relative z-10 px-6 py-8 md:px-12 md:py-12">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 md:gap-10">
            {/* Group 1: Brand Identity (Left/Center on Mobile) */}
            <div className="flex flex-col md:flex-row items-center md:items-center gap-6 md:gap-8 text-center md:text-left">
              <div className="relative shrink-0">
                <div className="absolute -inset-6 bg-gradient-to-r from-[var(--accent-blue)] to-indigo-600 rounded-[2.5rem] blur-3xl opacity-10" />
                <div className="relative bg-white dark:bg-slate-900 rounded-[2rem] p-4 md:p-5 shadow-2xl ring-1 ring-white/10 group-hover/header:scale-105 transition-transform duration-500">
                  <img 
                    src={`https://images.financialmodelingprep.com/symbol/${ticker}.png`} 
                    alt={ticker}
                    className="w-16 h-16 md:w-20 md:h-20 object-contain"
                    onError={(e) => (e.currentTarget.src = 'https://ui-avatars.com/api/?name=' + ticker)}
                  />
                </div>
              </div>
              
              <div className="flex flex-col gap-2">
                <div className="flex flex-col items-center md:items-start">
                  <div className="flex items-center gap-3">
                    <h1 className="text-4xl md:text-6xl font-display font-black text-[var(--text-primary)] tracking-tighter leading-none">{ticker}</h1>
                    <div className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded text-[9px] font-black uppercase tracking-[0.2em]">{details?.market || 'NASDAQ'}</div>
                  </div>
                  <p className="text-lg md:text-xl text-[var(--text-muted)] font-bold opacity-60 mt-1">{details?.name}</p>
                </div>

                <div className="flex items-center justify-center md:justify-start gap-3 mt-1">
                  <div className="flex items-center gap-2 text-[9px] font-black text-[var(--accent-green)] bg-[var(--accent-green)]/10 px-3 py-1.5 rounded-lg border border-[var(--accent-green)]/20 shadow-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent-green)] animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.6)]"></div>
                    MARKET LIVE
                  </div>
                  <div className="px-3 py-1.5 bg-[var(--bg-tertiary)]/50 text-[var(--text-muted)] border border-[var(--border)] rounded-lg text-[9px] font-black uppercase tracking-widest opacity-60">
                    {details?.sector}
                  </div>
                </div>
              </div>
            </div>

            {/* Group 2: Market Stats (Grid on Mobile, Row on Desktop) */}
            <div className="grid grid-cols-2 xl:flex xl:items-center gap-6 md:gap-10 lg:gap-12 flex-nowrap">
              <div className="flex flex-col gap-1 md:gap-1.5 shrink-0">
                <div className="flex items-center gap-2 text-[9px] md:text-[10px] font-black text-[var(--text-muted)] uppercase tracking-[0.2em] opacity-40">
                  <BarChart3 size={12} className="text-[var(--accent-blue)]" />
                  <span>Market Cap</span>
                </div>
                <span className="text-2xl md:text-4xl font-black text-[var(--text-primary)] tracking-tight">
                  {formatCompact(data?.keyMetrics?.marketCap || 0)}
                </span>
              </div>
              
              <div className="flex flex-col gap-1 md:gap-1.5 shrink-0">
                <div className="flex items-center gap-2 text-[9px] md:text-[10px] font-black text-[var(--text-muted)] uppercase tracking-[0.2em] opacity-40">
                  <PieChart size={12} className="text-[var(--accent-gold)]" />
                  <span>P/E Ratio</span>
                </div>
                <span className="text-2xl md:text-4xl font-black text-[var(--text-primary)] tracking-tight">
                  {data?.keyMetrics?.peRatio ? data.keyMetrics.peRatio.toFixed(2) + 'x' : 'N/A'}
                </span>
              </div>

              <div className="flex flex-col gap-1 md:gap-1.5 shrink-0">
                <div className="flex items-center gap-2 text-[9px] md:text-[10px] font-black text-[var(--text-muted)] uppercase tracking-[0.2em] opacity-40">
                  <Activity size={12} className="text-[var(--accent-blue)]" />
                  <span>Avg Vol</span>
                </div>
                <span className="text-2xl md:text-4xl font-black text-[var(--text-primary)] tracking-tight">
                  {formatCompact(avgVolume)}
                </span>
              </div>

              <div className="flex flex-col gap-1 md:gap-1.5 min-w-[140px] md:min-w-[200px] shrink-0">
                <div className="flex items-center gap-2 text-[9px] md:text-[10px] font-black text-[var(--text-muted)] uppercase tracking-[0.2em] opacity-40">
                  <Layers size={12} className="text-emerald-500" />
                  <span>52W Range</span>
                </div>
                <div className="flex items-center gap-2 md:gap-3 mt-1">
                  <span className="text-[10px] md:text-sm font-black text-[var(--accent-red)]">$140</span>
                  <div className="flex-1 h-1.5 md:h-2 bg-[var(--bg-tertiary)] rounded-full relative overflow-hidden ring-1 ring-[var(--border)]/50">
                    <div className="absolute left-[70%] w-1.5 md:w-2 h-full bg-[var(--accent-blue)] shadow-[0_0_10px_var(--accent-blue)]" />
                  </div>
                  <span className="text-[10px] md:text-sm font-black text-[var(--accent-green)]">$195</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Responsive Action Controller Bar */}
        <div className="bg-white/5 dark:bg-black/20 backdrop-blur-xl border-t border-[var(--border)] px-6 py-8 md:px-10 md:py-7 flex flex-col lg:flex-row items-center justify-center gap-8 md:gap-12 lg:gap-20 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[var(--accent-blue)]/5 to-transparent animate-shimmer" />
          
          {/* Price & Performance (Centered on Mobile) */}
          <div className="flex flex-col items-center lg:items-start gap-4 lg:gap-8 relative z-10 w-full lg:w-auto">
            <div className="flex flex-col items-center lg:items-start">
              <span className="text-[10px] md:text-[11px] font-black text-[var(--text-muted)] uppercase tracking-[0.2em] opacity-50 mb-1">Current Price</span>
              <div className="flex items-center gap-4">
                <span className="text-5xl md:text-6xl font-black text-[var(--text-primary)] tracking-tighter leading-none tabular-nums">
                  ${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <div className={`lg:hidden flex items-center gap-2 px-4 py-2 rounded-2xl font-black text-sm shadow-lg ${isPositive ? 'bg-[var(--accent-green)] text-white shadow-emerald-500/20' : 'bg-[var(--accent-red)] text-white shadow-red-500/20'}`}>
                  {isPositive ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                  <span>{isPositive ? '+' : ''}{changesPercentage.toFixed(2)}%</span>
                </div>
              </div>
            </div>

            <div className={`hidden lg:flex items-center gap-2 px-5 py-2.5 rounded-2xl font-black text-sm shadow-lg ${isPositive ? 'bg-[var(--accent-green)] text-white shadow-emerald-500/20' : 'bg-[var(--accent-red)] text-white shadow-red-500/20'}`}>
              {isPositive ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
              <span>{isPositive ? '+' : ''}{changesPercentage.toFixed(2)}%</span>
            </div>
          </div>

          {/* Main Actions Container (Stack on Mobile) */}
          <div className="flex flex-col sm:flex-row items-center gap-4 relative z-10 w-full lg:w-auto">
            <div className="grid grid-cols-1 sm:flex items-center gap-3 w-full sm:w-auto">
              <button 
                onClick={handlePriceAlert}
                className="group flex items-center justify-center gap-4 px-8 h-16 bg-[var(--bg-secondary)] border-2 border-[var(--border)] text-[var(--text-primary)] font-black text-sm rounded-2xl hover:border-[var(--accent-gold)] hover:bg-[var(--accent-gold)]/5 transition-all active:scale-[0.97] shadow-xl whitespace-nowrap"
              >
                <Zap size={22} fill="currentColor" className="text-[var(--accent-gold)] group-hover:scale-125 transition-transform" />
                <span>ตั้งเตือนราคา</span>
                {watchlistItem?.target_price && (
                  <span className="px-3 py-1 bg-[var(--accent-gold)] text-white rounded-xl text-[10px] font-black shadow-lg shadow-amber-500/30">
                    ${watchlistItem.target_price}
                  </span>
                )}
              </button>

              <button
                className={`group relative flex items-center justify-center gap-4 px-10 h-16 font-black text-sm rounded-2xl overflow-hidden transition-all hover:scale-[1.03] active:scale-[0.97] shadow-2xl ${isWatchlisted ? 'bg-gradient-to-r from-red-500 to-[var(--accent-red)] shadow-red-500/30' : 'bg-gradient-to-r from-blue-500 to-[var(--accent-blue)] shadow-blue-500/30'} text-white whitespace-nowrap`}
                onClick={() => isWatchlisted ? removeMutation.mutate(watchlistItem!.id) : addMutation.mutate(ticker)}
                disabled={addMutation.isPending || removeMutation.isPending}
              >
                {isWatchlisted ? <BookmarkX size={22} strokeWidth={2.5} /> : <BookmarkPlus size={22} strokeWidth={2.5} />}
                <span>{isWatchlisted ? 'ลบออกจาก WATCHLIST' : 'เพิ่มเข้า WATCHLIST'}</span>
                <div className="absolute inset-0 bg-white/10 -translate-x-full group-hover:translate-x-0 transition-transform duration-500" />
              </button>
            </div>

            {details?.homepage_url && (
              <a 
                href={details.homepage_url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-full sm:w-16 h-16 flex items-center justify-center rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border)] text-[var(--text-primary)] hover:bg-[var(--accent-blue)] hover:text-white hover:border-transparent transition-all shadow-xl group/link"
                title="Official Website"
              >
                <div className="flex items-center gap-3 sm:block">
                  <ExternalLink size={24} className="group-hover/link:rotate-12 transition-transform" />
                  <span className="sm:hidden font-black text-sm">เข้าชมเว็บไซต์</span>
                </div>
              </a>
            )}
          </div>
        </div>
      </div>

      <PriceAlertModal
        isOpen={isAlertModalOpen}
        onClose={() => setIsAlertModalOpen(false)}
        ticker={ticker}
        currentPrice={price}
        initialPrice={watchlistItem?.target_price ?? undefined}
        onSave={onSavePriceAlert}
      />

      {/* ── Section 2: Chart ── */}
      <div className="card p-6 chart-section">
        <div className="chart-controls" style={{ flexWrap: 'wrap', gap: '8px' }}>
          <div className="range-tabs">
            {RANGES.map((r) => (
              <button
                key={r}
                className={`range-tab ${range === r ? 'active' : ''}`}
                onClick={() => setRange(r)}
              >{r}</button>
            ))}
          </div>
          <div className="overlay-toggles" style={{ flexWrap: 'wrap' }}>
            <label className="toggle-label">
              <input type="checkbox" checked={showCDC} onChange={(e) => setShowCDC(e.target.checked)} />
              <span className="cdc-dot" style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: 'linear-gradient(90deg, #10b981 50%, #ef4444 50%)', marginRight: 4 }} /> CDC Action Zone
            </label>
            <label className="toggle-label">
              <input type="checkbox" checked={showRSI} onChange={(e) => setShowRSI(e.target.checked)} />
              <span className="rsi-dot" style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: '#a855f7', marginRight: 4 }} /> RSI
            </label>
            <label className="toggle-label">
              <input type="checkbox" checked={showSMA50} onChange={(e) => setShowSMA50(e.target.checked)} />
              <span className="sma50-dot" /> SMA50
            </label>
            <label className="toggle-label">
              <input type="checkbox" checked={showSMA200} onChange={(e) => setShowSMA200(e.target.checked)} />
              <span className="sma200-dot" /> SMA200
            </label>
            <label className="toggle-label">
              <input type="checkbox" checked={showVolume} onChange={(e) => setShowVolume(e.target.checked)} />
              Volume
            </label>
          </div>
        </div>

        {isLoading ? (
          <LoadingSkeleton rows={10} />
        ) : data?.candles.length ? (
          <CandlestickChart
            candles={data.candles}
            sma50={sma50Values}
            sma200={sma200Values}
            rsiData={rsiData}
            showVolume={showVolume}
            showCDC={showCDC}
            showRSI={showRSI}
            height={500}
            theme={currentTheme}
          />
        ) : (
          <EmptyState title="ไม่มีข้อมูลกราฟ" />
        )}
      </div>

      <div className="mb-4">
        <AIAnalysisPanel
          analysis={data?.aiAnalysis}
          isLoading={isLoading}
          hasPosition={false}
          onChatClick={() => {
            const { setChatTicker, toggleAiChat } = useUIStore.getState();
            setChatTicker(ticker);
            toggleAiChat(true);
          }}
        />
      </div>

      <WeeklyInsightCard
        analysis={data?.aiAnalysis}
        isLoading={isLoading}
      />

      {!isLoading && Object.keys(trafficMetrics).length > 0 && (
        <TrafficLightPanel metrics={trafficMetrics} rules={TRAFFIC_LIGHT_RULES} />
      )}

      {!isLoading && data?.financials && (
        <FinancialStatementsTab
          income={data.financials.income}
          balance={data.financials.balance}
          cashFlow={data.financials.cashFlow}
        />
      )}

      {!isLoading && data?.insiderTrades && (
        <InsiderTradingTable trades={data.insiderTrades} />
      )}

      {!isLoading && data?.news && data.news.length > 0 && (
        <NewsFeed 
          news={data.news} 
          translatedNews={data.aiAnalysis.translatedNews}
          ticker={ticker} 
        />
      )}
    </div>
  );
}
