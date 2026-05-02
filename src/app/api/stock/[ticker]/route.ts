import { NextResponse } from 'next/server';
import { fetchStockData } from '@/lib/api';
import { stockQuerySchema } from '@/lib/validators/stock.schema';
import { createClient } from '@/lib/supabase/server';

const RATE_LIMIT_MAP = new Map<string, { count: number; reset: number }>();
const RATE_LIMIT = 30;
const RATE_WINDOW = 60 * 1000; // 1 min

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = RATE_LIMIT_MAP.get(ip);
  if (!entry || entry.reset < now) {
    RATE_LIMIT_MAP.set(ip, { count: 1, reset: now + RATE_WINDOW });
    return true;
  }
  if (entry.count >= RATE_LIMIT) return false;
  entry.count++;
  return true;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ ticker: string }> },
) {
  // Rate limiting
  const ip = request.headers.get('x-forwarded-for') ?? 'unknown';
  if (!checkRateLimit(ip)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const { ticker } = await params;
  const url = new URL(request.url);
  const rangeParam = url.searchParams.get('range') ?? '1M';
  const userId = url.searchParams.get('userId') ?? undefined;

  // Validate inputs
  const parsed = stockQuerySchema.safeParse({ ticker: ticker.toUpperCase(), range: rangeParam, userId });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  try {
    // Auth check
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const stockData = await fetchStockData({
      ticker: parsed.data.ticker,
      range: parsed.data.range,
      userId: parsed.data.userId ?? user.id,
    });

    return NextResponse.json(stockData, {
      headers: { 'Cache-Control': 'private, max-age=300' },
    });
  } catch (err) {
    console.error('[stock/[ticker]]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 },
    );
  }
}
