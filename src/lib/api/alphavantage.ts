// ============================================================
// Alpha Vantage API Client
// Base URL: https://www.alphavantage.co/query
// Env: ALPHA_VANTAGE_API_KEY (server-side only)
// Rate limit: 5 calls/min, 500/day — uses p-queue
// ============================================================

import PQueue from 'p-queue';
import type { AVNewsItem, AVRSIPoint, AVMACDPoint, AVSMAPoint } from '@/types/api.types';

const BASE_URL = 'https://www.alphavantage.co/query';

// Singleton queue: 1 concurrent request, 1 per 12s = 5/min
const queue = new PQueue({ concurrency: 1, interval: 12000, intervalCap: 1 });

function getApiKey(): string {
  const key = process.env.ALPHA_VANTAGE_API_KEY;
  if (!key) throw new Error('ALPHA_VANTAGE_API_KEY is not set');
  return key;
}

/**
 * Fetch with exponential backoff: 1s → 2s → 4s → 8s (max 3 retries).
 */
async function avFetchWithRetry<T>(url: string, retries = 3): Promise<T> {
  let delay = 1000;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { next: { revalidate: 3600 } }); // 1h cache
      if (!res.ok) throw new Error(`AV HTTP ${res.status}`);
      const json = (await res.json()) as Record<string, unknown>;
      if (json['Note'] || json['Information']) {
        throw new Error(`Alpha Vantage rate limit: ${json['Note'] ?? json['Information']}`);
      }
      return json as T;
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, delay));
      delay *= 2;
    }
  }
  throw new Error('avFetchWithRetry: unreachable');
}

async function avQueue<T>(url: string): Promise<T> {
  return queue.add(() => avFetchWithRetry<T>(url)) as Promise<T>;
}

function buildUrl(params: Record<string, string>): string {
  const p = new URLSearchParams({ ...params, apikey: getApiKey() });
  return `${BASE_URL}?${p.toString()}`;
}

/**
 * Fetch news sentiment for a ticker (up to `limit` items).
 */
export async function getNewsSentiment(ticker: string, limit = 20): Promise<AVNewsItem[]> {
  type Response = { feed?: AVNewsItem[] };
  const data = await avQueue<Response>(
    buildUrl({ function: 'NEWS_SENTIMENT', tickers: ticker, limit: String(limit), sort: 'RELEVANCE' }),
  );
  return data.feed ?? [];
}

/**
 * Fetch RSI indicator data.
 */
export async function getRSI(
  ticker: string,
  interval: 'daily' | 'weekly' = 'daily',
  timePeriod = 14,
): Promise<AVRSIPoint[]> {
  type Response = { 'Technical Analysis: RSI'?: Record<string, { RSI: string }> };
  const data = await avQueue<Response>(
    buildUrl({ function: 'RSI', symbol: ticker, interval, time_period: String(timePeriod), series_type: 'close' }),
  );
  const raw = data['Technical Analysis: RSI'] ?? {};
  return Object.entries(raw)
    .map(([time, v]) => ({ time, RSI: parseFloat(v.RSI) }))
    .sort((a, b) => a.time.localeCompare(b.time));
}

/**
 * Fetch MACD indicator data.
 */
export async function getMACD(
  ticker: string,
  interval: 'daily' | 'weekly' = 'daily',
): Promise<AVMACDPoint[]> {
  type Response = { 'Technical Analysis: MACD'?: Record<string, { MACD: string; MACD_Signal: string; MACD_Hist: string }> };
  const data = await avQueue<Response>(
    buildUrl({ function: 'MACD', symbol: ticker, interval, series_type: 'close' }),
  );
  const raw = data['Technical Analysis: MACD'] ?? {};
  return Object.entries(raw)
    .map(([time, v]) => ({
      time,
      MACD: parseFloat(v.MACD),
      MACD_Signal: parseFloat(v.MACD_Signal),
      MACD_Hist: parseFloat(v.MACD_Hist),
    }))
    .sort((a, b) => a.time.localeCompare(b.time));
}

/**
 * Fetch Simple Moving Average (SMA) data.
 */
export async function getSMA(
  ticker: string,
  interval: 'daily' | 'weekly' = 'daily',
  timePeriod = 50,
): Promise<AVSMAPoint[]> {
  type Response = { 'Technical Analysis: SMA'?: Record<string, { SMA: string }> };
  const data = await avQueue<Response>(
    buildUrl({ function: 'SMA', symbol: ticker, interval, time_period: String(timePeriod), series_type: 'close' }),
  );
  const raw = data['Technical Analysis: SMA'] ?? {};
  return Object.entries(raw)
    .map(([time, v]) => ({ time, SMA: parseFloat(v.SMA) }))
    .sort((a, b) => a.time.localeCompare(b.time));
}

/**
 * Fetch 200-day SMA.
 */
export async function getSMA200(ticker: string): Promise<AVSMAPoint[]> {
  return getSMA(ticker, 'daily', 200);
}
