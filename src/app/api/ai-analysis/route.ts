import { NextResponse } from 'next/server';
import { z } from 'zod';
import { analyzeStock } from '@/lib/api/typhoon';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { format } from 'date-fns';

const bodySchema = z.object({
  ticker: z.string().regex(/^[A-Z]{1,5}$/),
  forceRefresh: z.boolean().optional().default(false),
  userId: z.string().uuid().optional(),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { ticker, forceRefresh } = parsed.data;
  const today = format(new Date(), 'yyyy-MM-dd');
  const cacheKey = `ai:${ticker}:${today}`;

  // Check existing AI cache
  if (!forceRefresh) {
    const admin = createAdminClient();
    const { data: cached } = await admin
      .from('api_cache')
      .select('data, ai_summary_th, sentiment_score, expires_at')
      .eq('cache_key', cacheKey)
      .maybeSingle();

    const cachedData = cached as any;
    if (cachedData && new Date(cachedData.expires_at) > new Date() && cachedData.ai_summary_th) {
      return NextResponse.json({
        cached: true,
        summary: cachedData.ai_summary_th,
        sentimentScore: cachedData.sentiment_score,
        data: cachedData.data,
      });
    }
  }

  // Fetch fresh stock data for analysis context
  try {
    const stockRes = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL}/api/stock/${ticker}?range=1M`,
      { headers: { Cookie: request.headers.get('cookie') ?? '' } },
    );
    if (!stockRes.ok) throw new Error('Failed to fetch stock context');
    const stockData = await stockRes.json();

    const analysis = await analyzeStock({
      ticker,
      companyName: stockData.details?.name ?? ticker,
      currentPrice: stockData.currentPrice ?? 0,
      newsItems: stockData.news ?? [],
      keyMetrics: stockData.keyMetrics ?? {},
      incomeStatement: stockData.financials?.income?.[0] ?? {},
      technicals: {
        rsi: stockData.technicals?.rsi?.slice(-1)[0]?.RSI ?? 50,
        macd: stockData.technicals?.macd?.slice(-1)[0] ?? { MACD: 0, MACD_Signal: 0, MACD_Hist: 0 },
        sma50: stockData.technicals?.sma50?.slice(-1)[0]?.SMA ?? stockData.currentPrice,
        sma200: stockData.technicals?.sma200?.slice(-1)[0]?.SMA ?? stockData.currentPrice,
      },
    });

    // Cache result
    const admin = createAdminClient();
    await (admin.from('api_cache') as any).upsert({
      cache_key: cacheKey,
      data: analysis as unknown as Record<string, unknown>,
      ai_summary_th: analysis.executiveSummary.currentState,
      sentiment_score: analysis.sentimentScore,
      cached_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    });

    return NextResponse.json(analysis);
  } catch (err) {
    console.error('[ai-analysis]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Analysis failed' },
      { status: 500 },
    );
  }
}
