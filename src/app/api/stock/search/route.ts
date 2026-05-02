import { NextResponse } from 'next/server';
import YahooFinanceClass from 'yahoo-finance2';
const YahooFinance = (YahooFinanceClass as any).default || YahooFinanceClass;
const yahooFinance = new YahooFinance({ suppressNotices: ['yahooSurvey'] });

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q');

  if (!q || q.length < 1) {
    return NextResponse.json([]);
  }

  try {
    const results = await yahooFinance.search(q, {
      quotesCount: 5,
      newsCount: 0,
      enableFuzzyQuery: true,
    });

    const suggestions = (results.quotes || [])
      .filter((quote: any) => quote.isYahooFinance && (quote.quoteType === 'EQUITY' || quote.quoteType === 'ETF'))
      .map((quote: any) => ({
        symbol: quote.symbol,
        shortname: quote.shortname || quote.longname || quote.symbol,
        exchange: quote.exchange,
        type: quote.quoteType,
      }));

    return NextResponse.json(suggestions);
  } catch (err) {
    console.error('Search error:', err);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}
