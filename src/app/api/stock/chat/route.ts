import { NextResponse } from 'next/server';
import { analyzeStockChat } from '@/lib/api/typhoon';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { ticker, message, history, stockData } = body;

    const response = await analyzeStockChat({
      ticker,
      message,
      history,
      stockData
    });

    return NextResponse.json({ response });
  } catch (error) {
    console.error('Chat API Error:', error);
    return NextResponse.json({ error: 'Failed to process chat' }, { status: 500 });
  }
}
