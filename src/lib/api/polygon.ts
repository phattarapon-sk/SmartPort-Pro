// ============================================================
// Polygon.io API Client
// Base URL: https://api.polygon.io
// Env: POLYGON_API_KEY (server-side only)
// ============================================================

import type { PolygonCandle, PolygonTickerDetails } from '@/types/api.types';

const BASE_URL = 'https://api.polygon.io';

function getApiKey(): string {
  const key = process.env.POLYGON_API_KEY;
  if (!key) throw new Error('POLYGON_API_KEY is not set');
  return key;
}

async function polygonFetch<T>(path: string): Promise<T> {
  const url = `${BASE_URL}${path}&apiKey=${getApiKey()}`;
  const res = await fetch(url, { next: { revalidate: 300 } }); // 5-min cache
  if (!res.ok) {
    throw new Error(`Polygon API error: ${res.status} ${res.statusText} — ${path}`);
  }
  return res.json() as Promise<T>;
}

type Timespan = 'day' | 'week' | 'month';

/**
 * Fetch OHLCV candlestick data for a given ticker and timespan.
 * @param ticker - Stock ticker symbol (e.g. "AAPL")
 * @param timespan - Aggregation period: 'day' | 'week' | 'month'
 * @param from - Start date in YYYY-MM-DD format
 * @param to - End date in YYYY-MM-DD format
 */
export async function getCandles(
  ticker: string,
  timespan: Timespan,
  from: string,
  to: string,
): Promise<PolygonCandle[]> {
  type Response = { results?: PolygonCandle[]; status: string; resultsCount: number };
  const data = await polygonFetch<Response>(
    `/v2/aggs/ticker/${ticker}/range/1/${timespan}/${from}/${to}?adjusted=true&sort=asc&limit=365`,
  );
  return data.results ?? [];
}

/**
 * Fetch the last trade for a ticker.
 */
export async function getLastTrade(ticker: string): Promise<{ price: number; size: number; timestamp: number }> {
  type Response = {
    results: { p: number; s: number; t: number };
    status: string;
  };
  const data = await polygonFetch<Response>(`/v2/last/trade/${ticker}?`);
  return {
    price: data.results.p,
    size: data.results.s,
    timestamp: data.results.t,
  };
}

/**
 * Fetch detailed ticker information including company description and branding.
 */
export async function getTickerDetails(ticker: string): Promise<PolygonTickerDetails> {
  type Response = { results: PolygonTickerDetails; status: string };
  const data = await polygonFetch<Response>(`/v3/reference/tickers/${ticker}?`);
  return data.results;
}
