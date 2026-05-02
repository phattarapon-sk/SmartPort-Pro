'use client';

import type { FMPInsiderTrade } from '@/types/api.types';
import { EmptyState } from '@/components/shared/EmptyState';
import { format } from 'date-fns';
import { th } from 'date-fns/locale';

interface InsiderTradingTableProps {
  trades: FMPInsiderTrade[];
}

const TYPE_MAP: Record<string, { label: string; cls: string }> = {
  'P-Purchase': { label: 'ซื้อ', cls: 'insider-buy' },
  'S-Sale': { label: 'ขาย', cls: 'insider-sell' },
  'A-Award': { label: 'รับมอบ', cls: 'insider-neutral' },
  'D-Return': { label: 'คืน', cls: 'insider-neutral' },
  'F-InKind': { label: 'แบบเดิม', cls: 'insider-neutral' },
  'M-Exempt': { label: 'Exempt', cls: 'insider-neutral' },
  'G-Gift': { label: 'ของขวัญ', cls: 'insider-neutral' },
};

function resolveType(type: string) {
  return TYPE_MAP[type] ?? { label: type, cls: 'insider-neutral' };
}

function formatDate(dateStr: string) {
  try {
    return format(new Date(dateStr), 'd MMM yy', { locale: th });
  } catch {
    return dateStr;
  }
}

export function InsiderTradingTable({ trades }: InsiderTradingTableProps) {
  if (trades.length === 0) {
    return (
      <div className="card">
        <EmptyState title="ไม่มีข้อมูลการซื้อขายผู้บริหาร" />
      </div>
    );
  }

  return (
    <div className="insider-section card">
      <h3 className="panel-title">🏢 การซื้อขายผู้บริหาร</h3>

      {/* Mobile: card list */}
      <div className="md:hidden space-y-3">
        {trades.map((trade, i) => {
          const typeInfo = resolveType(trade.transactionType);
          const value = (trade.securitiesTransacted ?? 0) * (trade.price ?? 0);
          return (
            <div key={i} className="p-3 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border)] flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--text-primary)] truncate max-w-[60%]">{trade.reportingName}</span>
                <span className={`type-badge ${typeInfo.cls} text-[10px]`}>{typeInfo.label}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>{formatDate(trade.transactionDate)}</span>
                <span className="font-mono">${value.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop: table */}
      <div className="hidden md:block table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>วันที่</th>
              <th>ชื่อ</th>
              <th>ประเภท</th>
              <th className="text-right">จำนวนหุ้น</th>
              <th className="text-right">ราคา</th>
              <th className="text-right">มูลค่า</th>
            </tr>
          </thead>
          <tbody>
            {trades.map((trade, i) => {
              const typeInfo = resolveType(trade.transactionType);
              const value = (trade.securitiesTransacted ?? 0) * (trade.price ?? 0);
              const isBuy = trade.transactionType === 'P-Purchase';
              return (
                <tr key={i} className={`data-row ${isBuy ? 'row-buy' : trade.transactionType === 'S-Sale' ? 'row-sell' : ''}`}>
                  <td>{formatDate(trade.transactionDate)}</td>
                  <td className="insider-name">{trade.reportingName}</td>
                  <td>
                    <span className={`type-badge ${typeInfo.cls}`}>{typeInfo.label}</span>
                  </td>
                  <td className="text-right mono">
                    {(trade.securitiesTransacted ?? 0).toLocaleString()}
                  </td>
                  <td className="text-right mono">
                    ${(trade.price ?? 0).toFixed(2)}
                  </td>
                  <td className="text-right mono">
                    ${value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
