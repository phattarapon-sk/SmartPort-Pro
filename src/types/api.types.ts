// ============================================================
// API-layer TypeScript types (Polygon, FMP, AlphaVantage, Typhoon)
// ============================================================

// ─── Polygon ─────────────────────────────────────────────────────────────────
export interface PolygonCandle {
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
  t: number;
  vw: number;
  n: number;
}

export interface PolygonTickerDetails {
  ticker: string;
  name: string;
  market: string;
  locale: string;
  type: string;
  currency_name: string;
  description: string;
  homepage_url: string;
  total_employees: number;
  list_date: string;
  branding: {
    logo_url?: string;
    icon_url?: string;
  };
}

// ─── FMP ─────────────────────────────────────────────────────────────────────
export interface FMPIncomeStatement {
  date: string;
  symbol: string;
  reportedCurrency: string;
  revenue: number;
  costOfRevenue: number;
  grossProfit: number;
  grossProfitRatio: number;
  researchAndDevelopmentExpenses: number;
  generalAndAdministrativeExpenses: number;
  sellingGeneralAndAdministrativeExpenses: number;
  operatingExpenses: number;
  costAndExpenses: number;
  interestIncome: number;
  interestExpense: number;
  depreciationAndAmortization: number;
  ebitda: number;
  ebitdaratio: number;
  operatingIncome: number;
  operatingIncomeRatio: number;
  totalOtherIncomeExpensesNet: number;
  incomeBeforeTax: number;
  incomeBeforeTaxRatio: number;
  incomeTaxExpense: number;
  netIncome: number;
  netIncomeRatio: number;
  eps: number;
  epsdiluted: number;
  weightedAverageShsOut: number;
  weightedAverageShsOutDil: number;
}

export interface FMPBalanceSheet {
  date: string;
  symbol: string;
  reportedCurrency: string;
  cashAndCashEquivalents: number;
  shortTermInvestments: number;
  cashAndShortTermInvestments: number;
  netReceivables: number;
  inventory: number;
  otherCurrentAssets: number;
  totalCurrentAssets: number;
  propertyPlantEquipmentNet: number;
  goodwill: number;
  intangibleAssets: number;
  goodwillAndIntangibleAssets: number;
  longTermInvestments: number;
  taxAssets: number;
  otherNonCurrentAssets: number;
  totalNonCurrentAssets: number;
  otherAssets: number;
  totalAssets: number;
  accountPayables: number;
  shortTermDebt: number;
  taxPayables: number;
  deferredRevenue: number;
  otherCurrentLiabilities: number;
  totalCurrentLiabilities: number;
  longTermDebt: number;
  deferredRevenueNonCurrent: number;
  deferredTaxLiabilitiesNonCurrent: number;
  otherNonCurrentLiabilities: number;
  totalNonCurrentLiabilities: number;
  otherLiabilities: number;
  capitalLeaseObligations: number;
  totalLiabilities: number;
  preferredStock: number;
  commonStock: number;
  retainedEarnings: number;
  accumulatedOtherComprehensiveIncomeLoss: number;
  othertotalStockholdersEquity: number;
  totalStockholdersEquity: number;
  totalDebt: number;
  netDebt: number;
}

export interface FMPCashFlowStatement {
  date: string;
  symbol: string;
  reportedCurrency: string;
  netIncome: number;
  depreciationAndAmortization: number;
  deferredIncomeTax: number;
  stockBasedCompensation: number;
  changeInWorkingCapital: number;
  accountsReceivables: number;
  inventory: number;
  accountsPayables: number;
  otherWorkingCapital: number;
  otherNonCashItems: number;
  netCashProvidedByOperatingActivities: number;
  investmentsInPropertyPlantAndEquipment: number;
  acquisitionsNet: number;
  purchasesOfInvestments: number;
  salesMaturitiesOfInvestments: number;
  otherInvestingActivites: number;
  netCashUsedForInvestingActivites: number;
  debtRepayment: number;
  commonStockIssued: number;
  commonStockRepurchased: number;
  dividendsPaid: number;
  otherFinancingActivites: number;
  netCashUsedProvidedByFinancingActivities: number;
  effectOfForexChangesOnCash: number;
  netChangeInCash: number;
  cashAtEndOfPeriod: number;
  cashAtBeginningOfPeriod: number;
  operatingCashFlow: number;
  capitalExpenditure: number;
  freeCashFlow: number;
}

export interface FMPKeyMetrics {
  peRatio: number;
  pegRatio: number;
  pbRatio: number;
  debtToEquity: number;
  roe: number;
  roa: number;
  currentRatio: number;
  dividendYield: number;
  marketCap: number;
  enterpriseValue: number;
  priceToSalesRatio: number;
  priceToFreeCashFlowsRatio: number;
  earningsYield: number;
}

export interface FMPInsiderTrade {
  symbol: string;
  transactionDate: string;
  reportingName: string;
  transactionType: string;
  securitiesTransacted: number;
  price: number;
  securitiesOwned: number;
  reportingCik: string;
}

export interface FMPInstitutionalHolder {
  holder: string;
  shares: number;
  dateReported: string;
  change: number;
  weightPercent: number;
}

// ─── AlphaVantage ─────────────────────────────────────────────────────────────
export interface AVNewsItem {
  title: string;
  url: string;
  time_published: string;
  authors: string[];
  summary: string;
  banner_image: string | null;
  source: string;
  category_within_source: string;
  overall_sentiment_score: number;
  overall_sentiment_label: string;
  ticker_sentiment: Array<{
    ticker: string;
    relevance_score: string;
    ticker_sentiment_score: string;
    ticker_sentiment_label: string;
  }>;
}

export interface AVRSIPoint {
  time: string;
  RSI: number;
}

export interface AVMACDPoint {
  time: string;
  MACD: number;
  MACD_Signal: number;
  MACD_Hist: number;
}

export interface AVSMAPoint {
  time: string;
  SMA: number;
}

// ─── Typhoon ─────────────────────────────────────────────────────────────────
export interface TyphoonAnalysisRequest {
  ticker: string;
  companyName: string;
  currentPrice: number;
  newsItems: AVNewsItem[];
  keyMetrics: FMPKeyMetrics;
  incomeStatement: FMPIncomeStatement;
  technicals: {
    rsi: number;
    macd: AVMACDPoint;
    sma50: number;
    sma200: number;
  };
  userPosition?: {
    ticker: string;
    shares: number;
    wac: number;
    unrealizedPnlPct: number;
  };
}

export interface TyphoonAnalysisResponse {
  executiveSummary: {
    currentState: string;
    majorRisks: string;
    actionableVerdict: string;
  };
  sentimentScore: number;
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  keyFactors: string[];
  personalizedAdvice?: string;
  technicalSignal: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  newsSummary?: Array<{
    title: string;
    impact: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
    summary: string;
  }>;
  newsSummariesByRange?: {
    "1w"?: Array<{ title: string; impact: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL'; summary: string }>;
    "2w"?: Array<{ title: string; impact: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL'; summary: string }>;
    "1m"?: Array<{ title: string; impact: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL'; summary: string }>;
    "3m"?: Array<{ title: string; impact: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL'; summary: string }>;
    "6m"?: Array<{ title: string; impact: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL'; summary: string }>;
  };
  translatedNews?: Array<{
    title: string;
    summary: string;
    impact: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
    url: string;
  }>;
  rawContent?: string;
}

// ─── Unified StockData ────────────────────────────────────────────────────────
export interface StockData {
  details: PolygonTickerDetails;
  currentPrice: number;
  previousClose: number;
  candles: PolygonCandle[];
  keyMetrics: FMPKeyMetrics;
  financials: {
    income: FMPIncomeStatement[];
    balance: FMPBalanceSheet[];
    cashFlow: FMPCashFlowStatement[];
  };
  insiderTrades: FMPInsiderTrade[];
  institutionalOwnership: FMPInstitutionalHolder[];
  news: AVNewsItem[];
  technicals: {
    rsi: AVRSIPoint[];
    macd: AVMACDPoint[];
    sma50: AVSMAPoint[];
    sma200: AVSMAPoint[];
  };
  aiAnalysis: TyphoonAnalysisResponse;
  cachedAt: string;
}
