import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createTransactionSchema, transactionFilterSchema } from '@/lib/validators/transaction.schema';

export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(request.url);
  const parsed = transactionFilterSchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { ticker, type, from, to, page, limit } = parsed.data;
  const offset = (page - 1) * limit;

  let query = (supabase.from('transactions') as any)
    .select('*', { count: 'exact' })
    .eq('user_id', user.id)
    .order('executed_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (ticker) query = query.eq('ticker', ticker);
  if (type) query = query.eq('type', type);
  if (from) query = query.gte('executed_at', from);
  if (to) query = query.lte('executed_at', to);

  const { data, count, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ data, count, page, limit });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const parsed = createTransactionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { data, error } = await (supabase.from('transactions') as any)
    .insert({ ...parsed.data, user_id: user.id })
    .select()
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json(data, { status: 201 });
}
