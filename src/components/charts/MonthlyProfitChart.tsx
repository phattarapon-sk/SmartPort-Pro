'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { TrendingUp, Calendar } from 'lucide-react';

interface MonthlyData {
  month: string;
  profit: number;
}

export function MonthlyProfitChart({ data }: { data: MonthlyData[] }) {
  const isPositive = (val: number) => val >= 0;

  return (
    <div className="card p-6 bg-[var(--bg-secondary)] border-[var(--border)] shadow-xl overflow-hidden relative group">
      <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
        <TrendingUp size={120} className="text-[var(--accent-blue)]" />
      </div>

      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--accent-blue)]/10 flex items-center justify-center text-[var(--accent-blue)] border border-[var(--accent-blue)]/20">
            <Calendar size={20} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[var(--text-primary)]">ผลตอบแทนรายเดือน</h3>
            <p className="text-xs text-[var(--text-muted)] font-medium uppercase tracking-tighter">Monthly Performance (USD)</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[var(--accent-green)]" />
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase">กำไร</span>
          </div>
          <div className="flex items-center gap-1.5 ml-2">
            <span className="w-2 h-2 rounded-full bg-[var(--accent-red)]" />
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase">ขาดทุน</span>
          </div>
        </div>
      </div>

      <div className="h-[250px] w-full relative">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="barGradGreen" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={1} />
                <stop offset="100%" stopColor="#059669" stopOpacity={0.8} />
              </linearGradient>
              <linearGradient id="barGradRed" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ef4444" stopOpacity={1} />
                <stop offset="100%" stopColor="#dc2626" stopOpacity={0.8} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1a1a24" vertical={false} />
            <XAxis 
              dataKey="month" 
              tick={{ fill: '#6b6b8a', fontSize: 11, fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis 
              tick={{ fill: '#6b6b8a', fontSize: 11, fontFamily: 'monospace' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${v}`}
            />
            <Tooltip
              cursor={{ fill: 'rgba(255,255,255,0.03)' }}
              contentStyle={{
                background: '#111118',
                border: '1px solid #2a2a38',
                borderRadius: 12,
                boxShadow: '0 10px 25px -5px rgba(0,0,0,0.3)',
                padding: '12px'
              }}
              labelStyle={{ color: '#f0f0f8', fontWeight: 'bold', marginBottom: '4px' }}
              itemStyle={{ color: '#10b981', fontWeight: 'bold' }}
              formatter={(value: any) => [`$${Number(value || 0).toLocaleString()}`, 'P/L']}
            />
            <Bar 
              dataKey="profit" 
              radius={[6, 6, 0, 0]}
              barSize={32}
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.profit >= 0 ? 'url(#barGradGreen)' : 'url(#barGradRed)'} 
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
