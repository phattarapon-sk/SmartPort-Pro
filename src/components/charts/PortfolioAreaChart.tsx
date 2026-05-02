'use client';

import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { format } from 'date-fns';
import { th } from 'date-fns/locale';
import type { PolygonCandle } from '@/types/api.types';

interface PortfolioAreaChartProps {
  candles: PolygonCandle[];
  ticker?: string;
  height?: number;
}

export function PortfolioAreaChart({ candles, ticker, height = 220 }: PortfolioAreaChartProps) {
  const data = candles.map((c) => ({
    date: format(new Date(c.t), 'd MMM', { locale: th }),
    price: c.c,
    open: c.o,
  }));

  const isPositive = data.length > 1 && (data[data.length - 1]?.price ?? 0) >= (data[0]?.price ?? 0);
  const color = isPositive ? '#10b981' : '#ef4444';

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={`grad-${ticker}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.25} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#1a1a24" />
        <XAxis
          dataKey="date"
          tick={{ fill: '#6b6b8a', fontSize: 11, fontFamily: "'Sarabun', sans-serif" }}
          axisLine={{ stroke: '#2a2a38' }}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fill: '#6b6b8a', fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }}
          axisLine={{ stroke: '#2a2a38' }}
          tickLine={false}
          tickFormatter={(v: number) => `$${v.toFixed(0)}`}
          width={55}
          domain={['auto', 'auto']}
        />
        <Tooltip
          contentStyle={{
            background: '#111118',
            border: '1px solid #2a2a38',
            borderRadius: 8,
            fontFamily: "'Sarabun', sans-serif",
          }}
          labelStyle={{ color: '#f0f0f8' }}
          itemStyle={{ color }}
          formatter={(value: any) => [`$${Number(value || 0).toFixed(2)}`, ticker ?? 'ราคา']}
        />
        <Area
          type="monotone"
          dataKey="price"
          stroke={color}
          strokeWidth={3}
          fill={`url(#grad-${ticker})`}
          dot={{ r: 3, fill: color, strokeWidth: 2, stroke: '#111118' }}
          activeDot={{ r: 5, fill: color, strokeWidth: 2, stroke: 'white' }}
          animationDuration={1500}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
