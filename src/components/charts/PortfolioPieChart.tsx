'use client';

import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip
} from 'recharts';
import { PieChart as PieIcon } from 'lucide-react';

interface AllocationData {
  name: string;
  value: number;
}

const COLORS = [
  '#3b82f6', // blue
  '#10b981', // green
  '#f59e0b', // amber
  '#ef4444', // red
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#f97316', // orange
  '#84cc16', // lime
  '#14b8a6', // teal
  '#6366f1', // indigo
  '#a855f7', // purple
  '#d946ef', // fuchsia
  '#f43f5e', // rose
];

export function PortfolioPieChart({ data, isLoading }: { data: AllocationData[]; isLoading?: boolean }) {
  if (isLoading) {
    return (
      <div className="card p-6 bg-[var(--bg-secondary)] border-[var(--border)] shadow-xl h-full flex flex-col animate-pulse">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-[var(--bg-tertiary)]" />
          <div className="space-y-2">
            <div className="h-4 w-24 bg-[var(--bg-tertiary)] rounded" />
            <div className="h-3 w-16 bg-[var(--bg-tertiary)] rounded" />
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="w-40 h-40 rounded-full border-8 border-[var(--bg-tertiary)] border-t-blue-500 animate-spin" />
        </div>
      </div>
    );
  }

  const totalValue = data.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <div className="card p-6 bg-[var(--bg-secondary)] border-[var(--border)] shadow-xl h-full flex flex-col">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-[var(--accent-gold)]/10 flex items-center justify-center text-[var(--accent-gold)] border border-[var(--accent-gold)]/20">
          <PieIcon size={20} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-[var(--text-primary)]">สัดส่วนพอร์ต</h3>
          <p className="text-xs text-[var(--text-muted)] font-medium uppercase tracking-tighter">Asset Allocation</p>
        </div>
      </div>

      <div className="h-[250px] relative w-full mb-6">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={90}
              paddingAngle={2}
              dataKey="value"
              animationBegin={0}
              animationDuration={800}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgba(0,0,0,0.2)" strokeWidth={1} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: '#111118',
                border: '1px solid #2a2a38',
                borderRadius: 12,
                boxShadow: '0 10px 25px -5px rgba(0,0,0,0.3)',
                fontFamily: 'Sarabun, sans-serif'
              }}
              formatter={(value: any, name: string) => {
                const val = Number(value || 0);
                const pct = totalValue > 0 ? ((val / totalValue) * 100).toFixed(1) : '0';
                return [`$${val.toLocaleString()} (${pct}%)`, name];
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        
        {/* Center label */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
          <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Total</div>
          <div className="text-xl font-extrabold text-[var(--text-primary)]">
            {data.length} Assets
          </div>
        </div>
      </div>

      {/* Custom Legend - Scrollable and Grid based */}
      <div className="flex-1 overflow-y-auto custom-scrollbar max-h-[150px] pr-2">
        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
          {data.map((item, index) => {
            const pct = totalValue > 0 ? ((item.value / totalValue) * 100).toFixed(1) : '0';
            return (
              <div key={item.name} className="flex items-center justify-between group">
                <div className="flex items-center gap-2 overflow-hidden">
                  <div 
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0" 
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="text-[11px] font-bold text-[var(--text-primary)] truncate uppercase tracking-tight">
                    {item.name}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-colors">
                  {pct}%
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
