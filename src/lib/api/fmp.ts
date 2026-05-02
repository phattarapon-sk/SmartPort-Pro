// ============================================================
// Financial Modeling Prep (FMP) API Client
// Base URL: https://financialmodelingprep.com/api/v3
// Env: FMP_API_KEY (server-side only)
// CRITICAL: Free tier = 250 calls/day — always check cache first
// ============================================================

import type {
  FMPIncomeStatement,
  FMPBalanceSheet,
  FMPCashFlowStatement,
  FMPKeyMetrics,
  FMPInsiderTrade,
  FMPInstitutionalHolder,
} from '@/types/api.types';

const BASE_URL = 'https://financialmodelingprep.com/api/v3';

function getApiKey(): string {
  const key = process.env.FMP_API_KEY;
  if (!key) throw new Error('FMP_API_KEY is not set');
  return key;
}

async function fmpFetch<T>(path: string): Promise<T> {
  const separator = path.includes('?') ? '&' : '?';
  const url = `${BASE_URL}${path}${separator}apikey=${getApiKey()}`;
  const res = await fetch(url, { next: { revalidate: 86400 } }); // 24h cache
  if (!res.ok) {
    throw new Error(`FMP API error: ${res.status} ${res.statusText} — ${path}`);
  }
  return res.json() as Promise<T>;
}

/**
 * Fetch annual income statements for up to `years` years.
 */
export async function getIncomeStatements(ticker: string, years = 10): Promise<FMPIncomeStatement[]> {
  const data = await fmpFetch<FMPIncomeStatement[]>(
    `/income-statement/${ticker}?period=annual&limit=${years}`,
  );
  return data;
}

/**
 * Fetch annual balance sheets for up to `years` years.
 */
export async function getBalanceSheets(ticker: string, years = 10): Promise<FMPBalanceSheet[]> {
  return fmpFetch<FMPBalanceSheet[]>(`/balance-sheet-statement/${ticker}?period=annual&limit=${years}`);
}

/**
 * Fetch annual cash flow statements for up to `years` years.
 */
export async function getCashFlows(ticker: string, years = 10): Promise<FMPCashFlowStatement[]> {
  return fmpFetch<FMPCashFlowStatement[]>(`/cash-flow-statement/${ticker}?period=annual&limit=${years}`);
}

/**
 * Fetch key financial metrics (P/E, PEG, P/B, ROE, etc.) — TTM.
 */
export async function getKeyMetrics(ticker: string): Promise<FMPKeyMetrics> {
  const data = await fmpFetch<FMPKeyMetrics[]>(`/key-metrics-ttm/${ticker}`);
  if (!data[0]) throw new Error(`No key metrics for ${ticker}`);
  // FMP key-metrics-ttm appends "TTM" to field names — normalise
  const raw = data[0] as unknown as Record<string, number>;
  return {
    peRatio: raw['peRatioTTM'] ?? raw['peRatio'] ?? 0,
    pegRatio: raw['pegRatioTTM'] ?? raw['pegRatio'] ?? 0,
    pbRatio: raw['pbRatioTTM'] ?? raw['pbRatio'] ?? 0,
    debtToEquity: raw['debtToEquityTTM'] ?? raw['debtToEquity'] ?? 0,
    roe: raw['roeTTM'] ?? raw['roe'] ?? 0,
    roa: raw['roaTTM'] ?? raw['roa'] ?? 0,
    currentRatio: raw['currentRatioTTM'] ?? raw['currentRatio'] ?? 0,
    dividendYield: raw['dividendYieldTTM'] ?? raw['dividendYield'] ?? 0,
    marketCap: raw['marketCapTTM'] ?? raw['marketCap'] ?? 0,
    enterpriseValue: raw['enterpriseValueTTM'] ?? raw['enterpriseValue'] ?? 0,
    priceToSalesRatio: raw['priceToSalesRatioTTM'] ?? raw['priceToSalesRatio'] ?? 0,
    priceToFreeCashFlowsRatio: raw['priceToFreeCashFlowsRatioTTM'] ?? raw['priceToFreeCashFlowsRatio'] ?? 0,
    earningsYield: raw['earningsYieldTTM'] ?? raw['earningsYield'] ?? 0,
  };
}

/**
 * Fetch recent insider trading activity.
 */
export async function getInsiderTrades(ticker: string, limit = 20): Promise<FMPInsiderTrade[]> {
  return fmpFetch<FMPInsiderTrade[]>(`/insider-trading?symbol=${ticker}&limit=${limit}`);
}

/**
 * Fetch institutional ownership data.
 */
export async function getInstitutionalOwnership(ticker: string): Promise<FMPInstitutionalHolder[]> {
  return fmpFetch<FMPInstitutionalHolder[]>(`/institutional-holder/${ticker}`);
}
