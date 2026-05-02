// ============================================================
// Unified API Orchestrator — fetchStockData
// Coordinates: Polygon + FMP + AlphaVantage + Typhoon
// Uses Supabase api_cache to minimize API calls
// ============================================================

import { createAdminClient } from '@/lib/supabase/admin';
import { getYahooData } from './yahoo';
import { analyzeStock } from './typhoon';
import type { StockData } from '@/types/api.types';
import { format, subYears, subMonths, subWeeks, subDays } from 'date-fns';

export type { StockData } from '@/types/api.types';
export * from './typhoon';

// ─── Date helpers ──────────────────────────────────────────────────────────────
function getRangeParams(range: string): { from: string; to: string; timespan: 'day' | 'week' | 'month' } {
  const to = format(new Date(), 'yyyy-MM-dd');
  switch (range) {
    case '1D': return { from: format(subDays(new Date(), 1), 'yyyy-MM-dd'), to, timespan: 'day' };
    case '1W': return { from: format(subWeeks(new Date(), 1), 'yyyy-MM-dd'), to, timespan: 'day' };
    case '1M': return { from: format(subMonths(new Date(), 1), 'yyyy-MM-dd'), to, timespan: 'day' };
    case '3M': return { from: format(subMonths(new Date(), 3), 'yyyy-MM-dd'), to, timespan: 'day' };
    case '1Y': return { from: format(subYears(new Date(), 1), 'yyyy-MM-dd'), to, timespan: 'week' };
    case '5Y': return { from: format(subYears(new Date(), 5), 'yyyy-MM-dd'), to, timespan: 'month' };
    default:   return { from: format(subMonths(new Date(), 1), 'yyyy-MM-dd'), to, timespan: 'day' };
  }
}

// ─── Cache helpers ─────────────────────────────────────────────────────────────
async function getCached(cacheKey: string): Promise<StockData | null> {
  try {
    const supabase = createAdminClient();
    const { data } = await (supabase.from('api_cache') as any)
      .select('data, expires_at')
      .eq('cache_key', cacheKey)
      .maybeSingle();

    if (!data) return null;
    if (new Date((data as any).expires_at) < new Date()) return null;
    return (data as any).data as unknown as StockData;
  } catch {
    return null;
  }
}

async function setCache(cacheKey: string, stockData: StockData, ttlMs: number): Promise<void> {
  try {
    const supabase = createAdminClient();
    await (supabase.from('api_cache') as any).upsert({
      cache_key: cacheKey,
      data: stockData as unknown as Record<string, unknown>,
      ai_summary_th: stockData.aiAnalysis.executiveSummary.currentState,
      sentiment_score: stockData.aiAnalysis.sentimentScore,
      cached_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + ttlMs).toISOString(),
    });
  } catch (err) {
    console.warn('Cache write failed:', err);
  }
}

// ─── Main Orchestrator ─────────────────────────────────────────────────────────

interface FetchStockOptions {
  ticker: string;
  range?: string;
  userId?: string;
  forceRefresh?: boolean;
}

/**
 * Master function: fetches and orchestrates all stock data using Yahoo Finance.
 */
export async function fetchStockData(options: FetchStockOptions): Promise<StockData> {
  const { ticker, range = '1M', forceRefresh = false } = options;
  const today = format(new Date(), 'yyyy-MM-dd');
  const cacheKey = `full:${ticker}:${today}:${range}`;

  // 1. Check cache
  if (!forceRefresh) {
    const cached = await getCached(cacheKey);
    if (cached) {
      console.log(`Cache hit: ${cacheKey}`);
      return cached;
    }
  }

  console.log(`Cache miss, fetching live data: ${ticker}`);
  
  // Use 1Y minimum for calculating SMA200 correctly
  const rangeParams = getRangeParams(range);
  const fromDateForTechnical = range === '1D' || range === '1W' || range === '1M' || range === '3M' ? format(subYears(new Date(), 1), 'yyyy-MM-dd') : rangeParams.from;

  let yahooData = await getYahooData(ticker, fromDateForTechnical, rangeParams.to).catch(() => null);
  
  // 4. Auto-detect Thai stocks if first attempt fails
  if (!yahooData && ticker.length >= 2 && ticker.length <= 8 && !ticker.includes('.')) {
    console.log(`Retrying with .BK for potential Thai stock: ${ticker}.BK`);
    yahooData = await getYahooData(`${ticker}.BK`, fromDateForTechnical, rangeParams.to).catch(() => null);
  }

  if (!yahooData) {
    throw new Error(`ไม่พบข้อมูลหุ้นสำหรับ ${ticker}`);
  }
  
  // Filter candles back to requested range
  const fromDateObj = new Date(rangeParams.from).getTime();
  const filteredCandles = yahooData.candles.filter(c => c.t >= fromDateObj);

  // 5. Typhoon AI analysis
  const latestRSI = yahooData.technicals.rsi[yahooData.technicals.rsi.length - 1]?.RSI ?? 50;
  const latestMACD = yahooData.technicals.macd[yahooData.technicals.macd.length - 1] ?? { time: today, MACD: 0, MACD_Signal: 0, MACD_Hist: 0 };
  const latestSMA50 = yahooData.technicals.sma50[yahooData.technicals.sma50.length - 1]?.SMA ?? yahooData.currentPrice;
  const latestSMA200 = yahooData.technicals.sma200[yahooData.technicals.sma200.length - 1]?.SMA ?? yahooData.currentPrice;

  const aiAnalysis = await analyzeStock({
    ticker,
    companyName: yahooData.details.name,
    currentPrice: yahooData.currentPrice,
    newsItems: yahooData.news,
    keyMetrics: yahooData.keyMetrics,
    incomeStatement: yahooData.financials.income[0] ?? ({} as never),
    technicals: { rsi: latestRSI, macd: latestMACD, sma50: latestSMA50, sma200: latestSMA200 },
  });

  // 6. Assemble unified object
  const stockData: StockData = {
    ...yahooData,
    candles: filteredCandles,
    aiAnalysis,
    cachedAt: new Date().toISOString(),
  };

  // 7. Write to cache (24h for full data) - Only if AI succeeded
  const isAiError = aiAnalysis.executiveSummary.currentState.includes('ไม่สามารถโหลดข้อมูล');
  if (!isAiError) {
    await setCache(cacheKey, stockData, 24 * 60 * 60 * 1000);
  } else {
    console.warn(`AI failed for ${ticker}, skipping cache to allow retry.`);
  }

  return stockData;
}
