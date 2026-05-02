import YahooFinanceClass from 'yahoo-finance2';
const YahooFinance = (YahooFinanceClass as any).default || YahooFinanceClass;
const yahooFinance = new YahooFinance({ suppressNotices: ['ripHistorical', 'yahooSurvey'] });

import { RSI, MACD, SMA } from 'technicalindicators';
import type { 
  PolygonCandle, PolygonTickerDetails, FMPKeyMetrics, 
  FMPIncomeStatement, FMPBalanceSheet, FMPCashFlowStatement,
  FMPInsiderTrade, FMPInstitutionalHolder, AVNewsItem, 
  AVRSIPoint, AVMACDPoint, AVSMAPoint 
} from '@/types/api.types';

export async function getYahooData(ticker: string, from: string, to: string) {
  // Fetch historical data for candles and technicals
  const chartRes = await yahooFinance.chart(ticker, { period1: from, period2: to, interval: '1d' });
  const historical = chartRes.quotes;
  
  // Fetch modules
  const modules = await yahooFinance.quoteSummary(ticker, {
    modules: [
      'assetProfile', 'price', 'defaultKeyStatistics', 'financialData', 
      'incomeStatementHistory', 'balanceSheetHistory', 'cashflowStatementHistory', 
      'institutionOwnership', 'insiderTransactions', 'summaryDetail'
    ]
  }).catch(() => null);

  if (!modules) return null;

  // Fetch news
  const searchRes: any = await yahooFinance.search(ticker, { newsCount: 30 }).catch(() => ({ news: [] }));
  const newsRaw = searchRes.news || [];

  // Helper to extract raw value from Yahoo's { raw, fmt } objects
  const val = (v: any) => (v && typeof v === 'object' && 'raw' in v ? v.raw : v || 0);

  // 1. Candles
  const candles: PolygonCandle[] = historical.map((h: any) => ({
    o: h.open, h: h.high, l: h.low, c: h.close, v: h.volume,
    t: h.date.getTime(), vw: h.close, n: 1
  }));

  // 2. Details
  const details: PolygonTickerDetails = {
    ticker,
    name: modules?.price?.shortName || ticker,
    market: modules?.price?.exchangeName || 'US',
    locale: 'US',
    type: 'CS',
    currency_name: modules?.price?.currency || 'USD',
    description: modules?.assetProfile?.longBusinessSummary || '',
    homepage_url: modules?.assetProfile?.website || '',
    total_employees: modules?.assetProfile?.fullTimeEmployees || 0,
    list_date: '',
    branding: { icon_url: `https://logo.clearbit.com/${modules?.assetProfile?.website?.replace(/^https?:\/\/(www\.)?/, '') || ''}` }
  };

  // 3. Key Metrics
  const keyMetrics: FMPKeyMetrics = {
    peRatio: val(modules?.defaultKeyStatistics?.trailingPE || modules?.defaultKeyStatistics?.forwardPE),
    pegRatio: val(modules?.defaultKeyStatistics?.pegRatio),
    pbRatio: val(modules?.defaultKeyStatistics?.priceToBook),
    debtToEquity: val(modules?.financialData?.debtToEquity) / 100, 
    roe: val(modules?.financialData?.returnOnEquity),
    roa: val(modules?.financialData?.returnOnAssets),
    currentRatio: val(modules?.financialData?.currentRatio),
    dividendYield: val(modules?.summaryDetail?.dividendYield),
    marketCap: val(modules?.price?.marketCap),
    enterpriseValue: val(modules?.defaultKeyStatistics?.enterpriseValue),
    priceToSalesRatio: val(modules?.summaryDetail?.priceToSalesTrailing12Months),
    priceToFreeCashFlowsRatio: val(modules?.financialData?.freeCashflow) ? val(modules?.price?.marketCap) / val(modules?.financialData?.freeCashflow) : 0,
    earningsYield: val(modules?.financialData?.ebitda) ? val(modules?.financialData?.ebitda) / val(modules?.defaultKeyStatistics?.enterpriseValue) : 0
  };

  // 4. Financials
  const income: FMPIncomeStatement[] = (modules?.incomeStatementHistory?.incomeStatementHistory || []).map((i: any) => ({
    date: i.endDate.toISOString().split('T')[0],
    symbol: ticker, reportedCurrency: 'USD',
    revenue: val(i.totalRevenue), costOfRevenue: val(i.costOfRevenue),
    grossProfit: val(i.grossProfit), grossProfitRatio: val(i.grossProfit) / val(i.totalRevenue),
    researchAndDevelopmentExpenses: val(i.researchDevelopment),
    generalAndAdministrativeExpenses: 0, sellingGeneralAndAdministrativeExpenses: val(i.sellingGeneralAdministrative),
    operatingExpenses: val(i.totalOperatingExpenses), costAndExpenses: 0,
    interestIncome: val(i.interestExpense), interestExpense: val(i.interestExpense),
    depreciationAndAmortization: 0, ebitda: val(i.ebit), ebitdaratio: 0,
    operatingIncome: val(i.operatingIncome), operatingIncomeRatio: val(i.operatingIncome) / val(i.totalRevenue),
    totalOtherIncomeExpensesNet: 0, incomeBeforeTax: val(i.incomeBeforeTax),
    incomeBeforeTaxRatio: 0, incomeTaxExpense: val(i.incomeTaxExpense),
    netIncome: val(i.netIncome), netIncomeRatio: val(i.netIncome) / val(i.totalRevenue),
    eps: 0, epsdiluted: 0, weightedAverageShsOut: 0, weightedAverageShsOutDil: 0
  }));

  const balance: FMPBalanceSheet[] = (modules?.balanceSheetHistory?.balanceSheetStatements || []).map((b: any) => ({
    date: b.endDate.toISOString().split('T')[0],
    symbol: ticker, reportedCurrency: 'USD',
    cashAndCashEquivalents: val(b.cash), shortTermInvestments: val(b.shortTermInvestments),
    cashAndShortTermInvestments: val(b.cash) + val(b.shortTermInvestments), netReceivables: val(b.netReceivables), inventory: val(b.inventory),
    otherCurrentAssets: val(b.otherCurrentAssets), totalCurrentAssets: val(b.totalCurrentAssets),
    propertyPlantEquipmentNet: val(b.propertyPlantEquipment), goodwill: val(b.goodWill),
    intangibleAssets: val(b.intangibleAssets), goodwillAndIntangibleAssets: 0,
    longTermInvestments: val(b.longTermInvestments), taxAssets: 0, otherNonCurrentAssets: 0,
    totalNonCurrentAssets: 0, otherAssets: 0, totalAssets: val(b.totalAssets),
    accountPayables: val(b.accountsPayable), shortTermDebt: val(b.shortLongTermDebt),
    taxPayables: 0, deferredRevenue: 0, otherCurrentLiabilities: val(b.otherCurrentLiab),
    totalCurrentLiabilities: val(b.totalCurrentLiabilities), longTermDebt: val(b.longTermDebt),
    deferredRevenueNonCurrent: 0, deferredTaxLiabilitiesNonCurrent: 0, otherNonCurrentLiabilities: 0,
    totalNonCurrentLiabilities: 0, otherLiabilities: val(b.otherLiab), capitalLeaseObligations: 0,
    totalLiabilities: val(b.totalLiab), preferredStock: 0, commonStock: val(b.commonStock),
    retainedEarnings: val(b.retainedEarnings), accumulatedOtherComprehensiveIncomeLoss: 0,
    othertotalStockholdersEquity: 0, totalStockholdersEquity: val(b.totalStockholderEquity),
    totalDebt: val(b.totalLiab) - val(b.totalStockholderEquity), netDebt: val(b.totalLiab) - val(b.cash)
  }));

  const cashFlow: FMPCashFlowStatement[] = (modules?.cashflowStatementHistory?.cashflowStatements || []).map((c: any) => ({
    date: c.endDate.toISOString().split('T')[0],
    symbol: ticker, reportedCurrency: 'USD',
    netIncome: val(c.netIncome), depreciationAndAmortization: val(c.depreciation),
    deferredIncomeTax: 0, stockBasedCompensation: 0, changeInWorkingCapital: 0,
    accountsReceivables: 0, inventory: 0, accountsPayables: 0, otherWorkingCapital: 0,
    otherNonCashItems: 0, netCashProvidedByOperatingActivities: val(c.totalCashFromOperatingActivities),
    investmentsInPropertyPlantAndEquipment: val(c.capitalExpenditures),
    acquisitionsNet: 0, purchasesOfInvestments: val(c.investments),
    salesMaturitiesOfInvestments: 0, otherInvestingActivites: 0,
    netCashUsedForInvestingActivites: val(c.totalCashflowsFromInvestingActivities),
    debtRepayment: 0, commonStockIssued: val(c.issuanceOfStock),
    commonStockRepurchased: val(c.repurchaseOfStock), dividendsPaid: val(c.dividendsPaid),
    otherFinancingActivites: 0, netCashUsedProvidedByFinancingActivities: val(c.totalCashFromFinancingActivities),
    effectOfForexChangesOnCash: 0, netChangeInCash: val(c.changeInCash),
    cashAtEndOfPeriod: 0, cashAtBeginningOfPeriod: 0, operatingCashFlow: val(c.totalCashFromOperatingActivities),
    capitalExpenditure: val(c.capitalExpenditures), freeCashFlow: val(c.totalCashFromOperatingActivities) + val(c.capitalExpenditures)
  }));

  // 5. News
  const news: AVNewsItem[] = newsRaw.map((n: any) => ({
    title: n.title, url: n.link, time_published: new Date(n.providerPublishTime * 1000).toISOString(),
    authors: [n.publisher], summary: n.title, source: n.publisher,
    category_within_source: '', overall_sentiment_score: 0.5, overall_sentiment_label: 'Neutral', ticker_sentiment: []
  }));

  // 6. Insider & Institutions
  const insiderTrades: FMPInsiderTrade[] = (modules?.insiderTransactions?.transactions || []).map((t: any) => ({
    symbol: ticker, transactionDate: t.startDate.toISOString().split('T')[0],
    reportingName: t.filerName || 'Unknown', transactionType: t.transactionText || '',
    securitiesTransacted: t.shares || 0, price: t.value ? (t.value / (t.shares || 1)) : 0,
    securitiesOwned: 0, reportingCik: ''
  }));
  
  const institutionalOwnership: FMPInstitutionalHolder[] = (modules?.institutionOwnership?.ownershipList || []).map((o: any) => ({
    holder: o.organization || 'Unknown', shares: o.position || 0,
    dateReported: o.reportDate.toISOString().split('T')[0], change: 0, weightPercent: o.pctHeld || 0
  }));

  // 7. Technical Indicators
  const closePrices = historical.map((h: any) => h.close);
  const rsiValues = RSI.calculate({ values: closePrices, period: 14 });
  const macdValues = MACD.calculate({ values: closePrices, fastPeriod: 12, slowPeriod: 26, signalPeriod: 9, SimpleMAOscillator: false, SimpleMASignal: false });
  const sma50Values = SMA.calculate({ values: closePrices, period: 50 });
  const sma200Values = SMA.calculate({ values: closePrices, period: 200 });
  
  const rsi: AVRSIPoint[] = rsiValues.map((v: number, i: number) => ({
    time: historical[i + 14]?.date.toISOString() || '', RSI: v
  }));
  const macd: AVMACDPoint[] = macdValues.map((v: any, i: number) => ({
    time: historical[i + 26]?.date.toISOString() || '', MACD: v.MACD, MACD_Signal: v.signal, MACD_Hist: v.histogram
  }));
  const sma50: AVSMAPoint[] = sma50Values.map((v: number, i: number) => ({
    time: historical[i + 50]?.date.toISOString() || '', SMA: v
  }));
  const sma200: AVSMAPoint[] = sma200Values.map((v: number, i: number) => ({
    time: historical[i + 200]?.date.toISOString() || '', SMA: v
  }));

  return {
    details, candles, keyMetrics, financials: { income, balance, cashFlow },
    insiderTrades, institutionalOwnership, news, technicals: { rsi, macd, sma50, sma200 },
    currentPrice: candles[candles.length - 1]?.c || 0,
    previousClose: val(modules?.summaryDetail?.previousClose || modules?.price?.regularMarketPreviousClose) || candles[candles.length - 2]?.c || candles[candles.length - 1]?.c || 0
  };
}
