'use client';

import { useState } from 'react';
import type { FMPIncomeStatement, FMPBalanceSheet, FMPCashFlowStatement } from '@/types/api.types';
import { EmptyState } from '@/components/shared/EmptyState';

interface FinancialStatementsTabProps {
  income: FMPIncomeStatement[];
  balance: FMPBalanceSheet[];
  cashFlow: FMPCashFlowStatement[];
}

type TabKey = 'income' | 'balance' | 'cashflow';

function fmtB(n: number) {
  if (Math.abs(n) >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (Math.abs(n) >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  return `$${n.toFixed(0)}`;
}

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const w = 80, h = 28;
  const points = values.map((v, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return `${x},${y}`;
  }).join(' ');
  const isUp = values[values.length - 1] >= values[0];
  return (
    <svg width={w} height={h} className="sparkline">
      <polyline points={points} fill="none" stroke={isUp ? '#10b981' : '#ef4444'} strokeWidth={1.5} />
    </svg>
  );
}

const INCOME_ROWS: Array<{ key: keyof FMPIncomeStatement; label: string; highlight?: boolean }> = [
  { key: 'revenue', label: 'รายได้รวม', highlight: true },
  { key: 'grossProfit', label: 'กำไรขั้นต้น' },
  { key: 'ebitda', label: 'EBITDA', highlight: true },
  { key: 'operatingIncome', label: 'กำไรจากการดำเนินงาน' },
  { key: 'netIncome', label: 'กำไรสุทธิ', highlight: true },
  { key: 'eps', label: 'EPS (กำไรต่อหุ้น)' },
  { key: 'epsdiluted', label: 'EPS Diluted' },
];

const BALANCE_ROWS: Array<{ key: keyof FMPBalanceSheet; label: string; highlight?: boolean }> = [
  { key: 'totalAssets', label: 'สินทรัพย์รวม', highlight: true },
  { key: 'totalCurrentAssets', label: 'สินทรัพย์หมุนเวียน' },
  { key: 'cashAndShortTermInvestments', label: 'เงินสด + ลงทุนระยะสั้น', highlight: true },
  { key: 'totalLiabilities', label: 'หนี้สินรวม' },
  { key: 'totalDebt', label: 'หนี้สินที่มีดอกเบี้ย', highlight: true },
  { key: 'totalStockholdersEquity', label: 'ส่วนของผู้ถือหุ้น', highlight: true },
  { key: 'netDebt', label: 'หนี้สุทธิ' },
];

const CASHFLOW_ROWS: Array<{ key: keyof FMPCashFlowStatement; label: string; highlight?: boolean }> = [
  { key: 'operatingCashFlow', label: 'กระแสเงินสดจากการดำเนินงาน', highlight: true },
  { key: 'capitalExpenditure', label: 'CapEx (รายจ่ายลงทุน)' },
  { key: 'freeCashFlow', label: 'Free Cash Flow', highlight: true },
  { key: 'netIncome', label: 'กำไรสุทธิ (อ้างอิง)' },
  { key: 'dividendsPaid', label: 'เงินปันผลจ่าย' },
  { key: 'stockBasedCompensation', label: 'Stock-Based Compensation' },
];

function IncomeTable({ data }: { data: FMPIncomeStatement[] }) {
  const years = data.map((d) => d.date.slice(0, 4));
  return (
    <div className="fin-table-wrapper">
      <table className="fin-table">
        <thead>
          <tr>
            <th className="fin-th">รายการ</th>
            {years.map((y) => <th key={y} className="fin-th text-right">{y}</th>)}
            <th className="fin-th text-center">แนวโน้ม</th>
          </tr>
        </thead>
        <tbody>
          {INCOME_ROWS.map(({ key, label, highlight }) => {
            const vals = data.map((d) => (d[key] as number) ?? 0);
            return (
              <tr key={key} className={highlight ? 'fin-row highlight' : 'fin-row'}>
                <td className="fin-td label">{label}</td>
                {vals.map((v, i) => (
                  <td key={i} className={`fin-td text-right ${v < 0 ? 'negative' : ''}`}>
                    {typeof v === 'number' && Math.abs(v) > 100 ? fmtB(v) : v?.toFixed(2)}
                  </td>
                ))}
                <td className="fin-td text-center"><Sparkline values={[...vals].reverse()} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function BalanceTable({ data }: { data: FMPBalanceSheet[] }) {
  const years = data.map((d) => d.date.slice(0, 4));
  return (
    <div className="fin-table-wrapper">
      <table className="fin-table">
        <thead>
          <tr>
            <th className="fin-th">รายการ</th>
            {years.map((y) => <th key={y} className="fin-th text-right">{y}</th>)}
            <th className="fin-th text-center">แนวโน้ม</th>
          </tr>
        </thead>
        <tbody>
          {BALANCE_ROWS.map(({ key, label, highlight }) => {
            const vals = data.map((d) => (d[key] as number) ?? 0);
            return (
              <tr key={key} className={highlight ? 'fin-row highlight' : 'fin-row'}>
                <td className="fin-td label">{label}</td>
                {vals.map((v, i) => (
                  <td key={i} className={`fin-td text-right ${v < 0 ? 'negative' : ''}`}>
                    {fmtB(v)}
                  </td>
                ))}
                <td className="fin-td text-center"><Sparkline values={[...vals].reverse()} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function CashFlowTable({ data }: { data: FMPCashFlowStatement[] }) {
  const years = data.map((d) => d.date.slice(0, 4));
  return (
    <div className="fin-table-wrapper">
      <table className="fin-table">
        <thead>
          <tr>
            <th className="fin-th">รายการ</th>
            {years.map((y) => <th key={y} className="fin-th text-right">{y}</th>)}
            <th className="fin-th text-center">แนวโน้ม</th>
          </tr>
        </thead>
        <tbody>
          {CASHFLOW_ROWS.map(({ key, label, highlight }) => {
            const vals = data.map((d) => (d[key] as number) ?? 0);
            return (
              <tr key={key} className={highlight ? 'fin-row highlight' : 'fin-row'}>
                <td className="fin-td label">{label}</td>
                {vals.map((v, i) => (
                  <td key={i} className={`fin-td text-right ${v < 0 ? 'negative' : ''}`}>
                    {fmtB(v)}
                  </td>
                ))}
                <td className="fin-td text-center"><Sparkline values={[...vals].reverse()} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function FinancialStatementsTab({ income, balance, cashFlow }: FinancialStatementsTabProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('income');

  if (!income.length && !balance.length && !cashFlow.length) {
    return <EmptyState title="ไม่มีข้อมูลงบการเงิน" description="กรุณาลองใหม่ภายหลัง" />;
  }

  return (
    <div className="fin-section card">
      <div className="fin-tabs">
        {(['income', 'balance', 'cashflow'] as TabKey[]).map((tab) => (
          <button
            key={tab}
            className={`fin-tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'income' ? '📊 งบกำไรขาดทุน' : tab === 'balance' ? '🏦 งบดุล' : '💵 กระแสเงินสด'}
          </button>
        ))}
      </div>

      {activeTab === 'income' && <IncomeTable data={income} />}
      {activeTab === 'balance' && <BalanceTable data={balance} />}
      {activeTab === 'cashflow' && <CashFlowTable data={cashFlow} />}
    </div>
  );
}
