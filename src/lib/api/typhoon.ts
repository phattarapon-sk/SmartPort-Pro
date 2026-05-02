// ============================================================
// Typhoon LLM — Thai-language AI Analysis Engine
// Base URL: https://api.opentyphoon.ai/v1
// Env: TYPHOON_API_KEY (server-side only)
// ============================================================

import { z } from 'zod';
import type { TyphoonAnalysisRequest, TyphoonAnalysisResponse } from '@/types/api.types';

const BASE_URL = 'https://api.opentyphoon.ai/v1';
const MODEL_PRIMARY = 'typhoon-v2.5-30b-a3b-instruct';
const MODEL_FALLBACK = 'typhoon-v2.5-30b-a3b-instruct';

function getApiKey(): string {
  const key = process.env.TYPHOON_API_KEY;
  if (!key) throw new Error('TYPHOON_API_KEY is not set');
  // Strip quotes if they exist (some env loaders might include them)
  return key.replace(/^["']|["']$/g, '');
}

const TYPHOON_SYSTEM_PROMPT = `
คุณคือนักวิเคราะห์การลงทุนอาวุโสที่เชี่ยวชาญตลาดหุ้น US และเข้าใจจิตวิทยาของนักลงทุนไทยรายย่อย
คุณต้องตอบเป็น JSON เท่านั้น ห้ามมีข้อความอื่นนอกจาก JSON
ใช้ภาษาไทยที่เป็นธรรมชาติ ตรงไปตรงมา เหมาะกับผู้อ่านที่มีความรู้การลงทุนระดับกลาง
`.trim();

const typhoonResponseSchema = z.object({
  executiveSummary: z.object({
    currentState: z.string(),
    majorRisks: z.string(),
    actionableVerdict: z.string(),
  }),
  sentimentScore: z.number().int().min(0).max(100),
  confidence: z.enum(['HIGH', 'MEDIUM', 'LOW']),
  keyFactors: z.array(z.string()).min(1).max(7),
  technicalSignal: z.enum(['BULLISH', 'BEARISH', 'NEUTRAL']),
  newsSummariesByRange: z.object({
    "1w": z.array(z.object({ title: z.string(), impact: z.enum(['POSITIVE', 'NEGATIVE', 'NEUTRAL']), summary: z.string() })).optional(),
    "2w": z.array(z.object({ title: z.string(), impact: z.enum(['POSITIVE', 'NEGATIVE', 'NEUTRAL']), summary: z.string() })).optional(),
    "1m": z.array(z.object({ title: z.string(), impact: z.enum(['POSITIVE', 'NEGATIVE', 'NEUTRAL']), summary: z.string() })).optional(),
    "3m": z.array(z.object({ title: z.string(), impact: z.enum(['POSITIVE', 'NEGATIVE', 'NEUTRAL']), summary: z.string() })).optional(),
    "6m": z.array(z.object({ title: z.string(), impact: z.enum(['POSITIVE', 'NEGATIVE', 'NEUTRAL']), summary: z.string() })).optional(),
  }).optional(),
  translatedNews: z.array(z.object({
    title: z.string(),
    summary: z.string(),
    impact: z.enum(['POSITIVE', 'NEGATIVE', 'NEUTRAL']),
    url: z.string(),
  })).optional(),
  rawContent: z.string().optional(),
});

function buildUserPrompt(req: TyphoonAnalysisRequest): string {
  const f = (n: any, d = 2) => (typeof n === 'number' && !isNaN(n) ? n.toFixed(d) : 'N/A');

  const news = req.newsItems
    .slice(0, 20)
    .map((n, i) => `${i + 1}. [URL: ${n.url}] [${n.time_published}] [${n.overall_sentiment_label}] ${n.title} — ${n.summary.slice(0, 150)}`)
    .join('\n');

  const position = req.userPosition
    ? `\nพอร์ตผู้ใช้: ถือ ${req.userPosition.shares} หุ้น ราคาทุน $${f(req.userPosition.wac)} กำไร/ขาดทุน ${f(req.userPosition.unrealizedPnlPct)}%`
    : '';

  return `
วิเคราะห์หุ้น ${req.ticker} (${req.companyName}) ราคา $${f(req.currentPrice)}

=== ข้อมูลพื้นฐาน ===
P/E: ${f(req.keyMetrics.peRatio)} | PEG: ${f(req.keyMetrics.pegRatio)} | P/B: ${f(req.keyMetrics.pbRatio)}
ROE: ${f(req.keyMetrics.roe * 100, 1)}% | D/E: ${f(req.keyMetrics.debtToEquity)} | Current Ratio: ${f(req.keyMetrics.currentRatio)}
Dividend Yield: ${f(req.keyMetrics.dividendYield * 100)}%
รายได้ล่าสุด: $${f(req.incomeStatement.revenue / 1e9)}B | กำไรสุทธิ: $${f(req.incomeStatement.netIncome / 1e9)}B | EPS: ${f(req.incomeStatement.eps)}

=== ตัวชี้วัดทางเทคนิค ===
RSI(14): ${f(req.technicals.rsi, 1)} | MACD: ${f(req.technicals.macd.MACD, 3)} | Signal: ${f(req.technicals.macd.MACD_Signal, 3)}
SMA50: $${f(req.technicals.sma50)} | SMA200: $${f(req.technicals.sma200)}

=== ข่าว (20 รายการ) ===
${news}
${position}

ตอบเป็น JSON ตาม schema นี้เท่านั้น (ห้ามมีข้อความอื่น):
{
  "executiveSummary": { "currentState": "...", "majorRisks": "...", "actionableVerdict": "..." },
  "sentimentScore": 85,
  "confidence": "HIGH",
  "keyFactors": ["..."],
  "technicalSignal": "BULLISH",
  "newsSummariesByRange": {
    "1w": [{"title": "...", "impact": "POSITIVE", "summary": "..."}],
    "2w": [...], "1m": [...], "3m": [...], "6m": [...]
  },
  "translatedNews": [
    { "title": "...", "summary": "...", "impact": "...", "url": "..." }
  ]
}

ข้อกำหนดสำคัญ:
1. 'newsSummariesByRange' ต้องมีครบทั้ง 5 ช่วงเวลา (ถ้าข่าวน้อยให้วิเคราะห์แนวโน้มแทน)
2. 'translatedNews' ขอให้แปลและสรุปข่าวที่สำคัญที่สุด 8-10 รายการให้เป็นภาษาไทยที่อ่านง่ายและน่าสนใจ
3. ใช้ภาษาไทยที่เป็นธรรมชาติสำหรับนักลงทุน
4. คุณมีพื้นที่ในการตอบ (tokens) เหลือเฟือ สามารถวิเคราะห์เจาะลึกได้เต็มที่`.trim();
}

export async function analyzeStock(request: TyphoonAnalysisRequest): Promise<TyphoonAnalysisResponse> {
  const apiKey = getApiKey();
  const userPrompt = buildUserPrompt(request);

  async function callModel(model: string): Promise<TyphoonAnalysisResponse> {
    const res = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: TYPHOON_SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.3,
        max_tokens: 8000,
        response_format: { type: 'json_object' },
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Typhoon API error: ${res.status} — ${err}`);
    }

    const data = await res.json();
    const content = data.choices[0]?.message?.content ?? '';
    const parsed = JSON.parse(content);
    return {
      ...typhoonResponseSchema.parse(parsed),
      rawContent: content
    };
  }

  try {
    return await callModel(MODEL_PRIMARY);
  } catch (primaryErr) {
    try {
      return await callModel(MODEL_FALLBACK);
    } catch (fallbackErr) {
      return {
        executiveSummary: {
          currentState: 'ไม่สามารถโหลดข้อมูลวิเคราะห์ได้ในขณะนี้',
          majorRisks: 'กรุณาลองใหม่อีกครั้ง',
          actionableVerdict: `Error: ${fallbackErr instanceof Error ? fallbackErr.message : String(fallbackErr)}`,
        },
        sentimentScore: 50,
        confidence: 'LOW',
        keyFactors: ['ไม่สามารถวิเคราะห์ได้'],
        technicalSignal: 'NEUTRAL',
        newsSummariesByRange: { "1w": [], "2w": [], "1m": [], "3m": [], "6m": [] },
        rawContent: 'Failed to parse or fetch AI response'
      };
    }
  }
}

export async function analyzeStockChat(req: {
  ticker: string;
  message: string;
  history: any[];
  stockData: any;
}): Promise<string> {
  const apiKey = getApiKey();
  
  const systemPrompt = `
คุณคือนักวิเคราะห์หุ้น AI อัจฉริยะ (Insight AI) ประจำหุ้น ${req.ticker}
ข้อมูลปัจจุบันของหุ้น:
- ราคา: $${req.stockData.price}
- P/E: ${req.stockData.metrics?.peRatio || 'N/A'}
- RSI: ${req.stockData.technicals?.rsi?.[0]?.RSI?.toFixed(2) || 'N/A'}

คำแนะนำการตอบ:
1. ตอบเป็นภาษาไทยที่เป็นมิตรและเป็นมืออาชีพ
2. ใช้ข้อมูลที่ให้มาในการสนับสนุนคำตอบ
3. หากต้องวิเคราะห์ยาวๆ ให้ใช้ Markdown (ตัวหนา **, รายการ -) และเว้นบรรทัดให้สวยงาม เพื่อให้อ่านง่าย
4. ห้ามแนะนำการลงทุนโดยตรง ให้ใช้คำว่า "จากการวิเคราะห์ข้อมูลพบว่า..."
`.trim();

  const messages = [
    { role: 'system', content: systemPrompt },
    ...req.history.slice(-10).map((m: any) => ({ role: m.role, content: m.content })),
    { role: 'user', content: req.message },
  ];

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000); // 25s timeout

    const res = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: MODEL_PRIMARY,
        messages,
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    clearTimeout(timeoutId);
    if (!res.ok) throw new Error(`Typhoon Chat API error: ${res.status}`);
    const data = await res.json();
    return data.choices[0]?.message?.content ?? 'ขออภัยครับ ผมไม่สามารถประมวลผลคำตอบได้ในขณะนี้';
  } catch (error) {
    console.error('Typhoon Chat Error:', error);
    return 'ขออภัยครับ เกิดข้อผิดพลาดในการเชื่อมต่อกับ AI';
  }
}
