'use client';

import {
  ComposedChart, Line, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { Activity, TrendingUp, TrendingDown } from 'lucide-react';

interface GrowthData {
  name: string;
  equity: number;
  cost: number;
}

export function PerformanceLineChart({ data, isLoading }: { data: GrowthData[]; isLoading?: boolean }) {
  const latest = data[data.length - 1];
  const totalPnL = latest ? latest.equity - latest.cost : 0;
  const isProfit = totalPnL >= 0;

  if (isLoading) {
    return (
      <div className="card p-6 bg-[var(--bg-secondary)] border-[var(--border)] shadow-xl overflow-hidden relative animate-pulse h-full flex flex-col">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--bg-tertiary)]" />
            <div className="space-y-2">
              <div className="h-4 w-32 bg-[var(--bg-tertiary)] rounded" />
              <div className="h-3 w-20 bg-[var(--bg-tertiary)] rounded" />
            </div>
          </div>
        </div>
        <div className="flex-1 w-full bg-[var(--bg-tertiary)]/50 rounded-2xl min-h-[300px]" />
      </div>
    );
  }

  return (
    <div className="card p-6 bg-[var(--bg-secondary)] border-[var(--border)] shadow-xl overflow-hidden relative group h-full flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors ${isProfit ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
            {isProfit ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
          </div>
          <div>
            <h3 className="text-lg font-bold text-[var(--text-primary)]">การวิเคราะห์พอร์ต</h3>
            <div className="flex items-center gap-2">
              <p className="text-xs text-[var(--text-muted)] font-medium uppercase tracking-tighter">
                {isProfit ? 'Profit Analysis' : 'Loss Analysis'}
              </p>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${isProfit ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                {isProfit ? 'กำไร' : 'ขาดทุน'} {isProfit ? '+' : ''}{totalPnL.toLocaleString()} USD
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="w-3 h-0.5 rounded-full bg-[#ec4899]" />
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase">Equity</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-0.5 rounded-full bg-[#3b82f6]" />
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase">Cost</span>
          </div>
        </div>
      </div>

      <div className="flex-1 w-full relative min-h-[300px]">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <ComposedChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="pnlGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={isProfit ? '#10b981' : '#ef4444'} stopOpacity={0.2} />
                <stop offset="95%" stopColor={isProfit ? '#10b981' : '#ef4444'} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="5 5" stroke="#1a1a24" vertical={false} />
            <XAxis 
              dataKey="name" 
              tick={{ fill: '#6b6b8a', fontSize: 11, fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
              dy={10}
            />
            <YAxis 
              tick={{ fill: '#6b6b8a', fontSize: 11, fontFamily: 'monospace' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${v.toLocaleString()}`}
              domain={['auto', 'auto']}
              width={65}
            />
            <Tooltip
              contentStyle={{
                background: '#111118',
                border: '1px solid #2a2a38',
                borderRadius: 16,
                boxShadow: '0 20px 50px -12px rgba(0,0,0,0.5)',
                padding: '16px',
                backdropFilter: 'blur(10px)'
              }}
              labelStyle={{ color: '#f0f0f8', fontWeight: 'bold', marginBottom: '8px' }}
              itemStyle={{ fontWeight: 'bold', fontSize: '12px' }}
              cursor={{ stroke: '#2a2a38', strokeWidth: 1 }}
              formatter={(value: any, name: any) => {
                const label = name === 'equity' ? 'มูลค่าพอร์ต' : 'ต้นทุนสะสม';
                return [`$${Number(value || 0).toLocaleString()}`, label];
              }}
            />
            
            <Area
              type="monotone"
              dataKey="equity"
              stroke="none"
              fill="url(#pnlGradient)"
              baseLine={latest?.cost || 0}
              animationDuration={800}
            />

            <Line 
              type="monotone" 
              dataKey="equity" 
              stroke={isProfit ? "#10b981" : "#ef4444"} 
              strokeWidth={4}
              dot={{ r: 4, fill: isProfit ? "#10b981" : "#ef4444", strokeWidth: 2, stroke: '#111118' }}
              activeDot={{ r: 6, fill: 'white', strokeWidth: 3, stroke: isProfit ? "#10b981" : "#ef4444" }}
              animationDuration={1000}
            />
            <Line 
              type="monotone" 
              dataKey="cost" 
              stroke="#3b82f6" 
              strokeWidth={3}
              dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#111118' }}
              activeDot={{ r: 6, fill: 'white', strokeWidth: 3, stroke: '#3b82f6' }}
              animationDuration={1200}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
