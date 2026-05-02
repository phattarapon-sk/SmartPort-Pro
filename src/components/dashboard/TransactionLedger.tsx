'use client';

import { useState, useCallback } from 'react';
import { useTransactions } from '@/hooks/useTransactions';
import { LoadingSkeleton } from '@/components/shared/LoadingSkeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import Decimal from 'decimal.js';
import { format } from 'date-fns';
import { th } from 'date-fns/locale';
import { Plus, Download, Search, Trash2, ArrowUpRight, ArrowDownLeft, Wallet, Percent, Pencil, Check, X, ChevronDown, ArrowUpDown, Info } from 'lucide-react';
import type { Database } from '@/types/database.types';
import type { CreateTransactionInput, UpdateTransactionInput } from '@/lib/validators/transaction.schema';

type DBTransaction = Database['public']['Tables']['transactions']['Row'] & { fee?: number };

const formatForDateTimeLocal = (isoString: string | undefined | null) => {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

const TYPE_CONFIG: Record<string, { label: string; icon: any; color: string; bg: string }> = {
  BUY:      { label: 'ซื้อ',     icon: ArrowDownLeft,  color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)' },
  SELL:     { label: 'ขาย',     icon: ArrowUpRight,   color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)' },
  DEPOSIT:  { label: 'ฝากเงิน',   icon: Wallet,         color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.1)' },
  WITHDRAW: { label: 'ถอนเงิน',   icon: Wallet,         color: '#6366f1', bg: 'rgba(99, 102, 241, 0.1)' },
  DIVIDEND: { label: 'ปันผล',    icon: Percent,        color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)' },
};

function downloadCSV(rows: DBTransaction[]) {
  const header = 'วันที่,Ticker,ประเภท,จำนวน,ราคา/หุ้น,ค่าธรรมเนียม,มูลค่ารวม,สกุลเงิน,หมายเหตุ';
  const lines = rows.map((r) => [
    r.executed_at.slice(0, 10),
    r.ticker ?? '',
    r.type,
    r.quantity ?? '',
    r.price_per_unit ?? '',
    r.fee ?? 0,
    r.total_amount,
    r.currency,
    r.notes ?? '',
  ].join(','));
  const csv = [header, ...lines].join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'transactions.csv'; a.click();
  URL.revokeObjectURL(url);
}

interface AddFormProps {
  onSubmit: (data: CreateTransactionInput) => void;
  onClose: () => void;
}

function AddTransactionForm({ onSubmit, onClose }: AddFormProps) {
  const [form, setForm] = useState({
    type: 'BUY' as CreateTransactionInput['type'],
    ticker: '',
    quantity: '',
    price_per_unit: '',
    fee: '0',
    total_amount: '',
    currency: 'USD',
    notes: '',
    executed_at: formatForDateTimeLocal(new Date().toISOString()),
  });

  const needsTicker = ['BUY', 'SELL', 'DIVIDEND'].includes(form.type);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const qty = new Decimal(form.quantity || '0');
    const price = new Decimal(form.price_per_unit || '0');
    const fee = new Decimal(form.fee || '0');
    
    const calculatedTotal = qty.times(price).plus(fee);
    const total = form.total_amount ? new Decimal(form.total_amount) : calculatedTotal;
    
    const [date, time] = form.executed_at.split('T');
    onSubmit({
      type: form.type,
      ticker: needsTicker ? form.ticker.toUpperCase() : undefined,
      quantity: needsTicker ? qty.toNumber() : undefined,
      price_per_unit: needsTicker ? price.toNumber() : undefined,
      fee: fee.toNumber(),
      total_amount: total.toNumber(),
      currency: form.currency,
      exchange_rate_to_usd: 1.0, // Hardcoded back to 1.0
      notes: form.notes || undefined,
      executed_at: new Date(`${date}T${time}`).toISOString(),
    });
  }

  const calculatedPreview = (() => {
    try {
      const q = new Decimal(form.quantity || '0');
      const p = new Decimal(form.price_per_unit || '0');
      const f = new Decimal(form.fee || '0');
      return q.times(p).plus(f).toNumber();
    } catch { return 0; }
  })();

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[var(--bg-secondary)] border border-[var(--border)] rounded-2xl w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-[var(--border)] bg-[var(--bg-tertiary)]">
          <h3 className="text-xl font-bold text-[var(--text-primary)]">เพิ่มธุรกรรมใหม่</h3>
          <button className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-[var(--text-muted)]">ประเภท</label>
              <select 
                className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none"
                value={form.type} 
                onChange={(e) => setForm({ ...form, type: e.target.value as CreateTransactionInput['type'] })}
              >
                {Object.entries(TYPE_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-[var(--text-muted)]">สกุลเงิน</label>
              <select 
                className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none"
                value={form.currency} 
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
              >
                <option value="USD">USD ($)</option>
                <option value="THB">THB (฿)</option>
              </select>
            </div>
          </div>
          
          {needsTicker && (
            <>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-[var(--text-muted)]">สัญลักษณ์ (Ticker)</label>
                <input
                  className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none uppercase font-bold"
                  value={form.ticker} onChange={(e) => setForm({ ...form, ticker: e.target.value.toUpperCase() })}
                  placeholder="เช่น AAPL, TSLA" pattern="[A-Z0-9.]{1,10}" required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-[var(--text-muted)]">จำนวนหุ้น</label>
                  <input 
                    type="number" step="any" min="0" required
                    className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none"
                    value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-[var(--text-muted)]">ราคาซื้อ (ต่อหุ้น)</label>
                  <input 
                    type="number" step="any" min="0" required
                    className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none"
                    value={form.price_per_unit} onChange={(e) => setForm({ ...form, price_per_unit: e.target.value })} 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-[var(--text-muted)]">ค่าธรรมเนียม (Fee)</label>
                <input 
                  type="number" step="any" min="0"
                  className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none"
                  value={form.fee} onChange={(e) => setForm({ ...form, fee: e.target.value })} 
                />
              </div>
            </>
          )}

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-[var(--text-muted)]">ยอดจ่ายจริง (Total Paid)</label>
              <span className="text-[10px] text-blue-500 font-bold flex items-center gap-1">
                <Info size={10} /> คำนวณให้: {calculatedPreview.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <input 
              type="number" step="any" min="0"
              className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none font-bold"
              value={form.total_amount} onChange={(e) => setForm({ ...form, total_amount: e.target.value })}
              placeholder={calculatedPreview.toString()} 
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-[var(--text-muted)]">วันที่และเวลา</label>
            <div className="grid grid-cols-2 gap-3">
              <input type="date" required className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-xs [color-scheme:dark]" value={form.executed_at.split('T')[0]} onChange={(e) => setForm({ ...form, executed_at: `${e.target.value}T${form.executed_at.split('T')[1]}` })} />
              <input type="time" required className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-xs [color-scheme:dark]" value={form.executed_at.split('T')[1]} onChange={(e) => setForm({ ...form, executed_at: `${form.executed_at.split('T')[0]}T${e.target.value}` })} />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" className="flex-1 px-4 py-3 rounded-xl border border-[var(--border)] text-[var(--text-muted)] font-bold hover:bg-[var(--bg-tertiary)]" onClick={onClose}>ยกเลิก</button>
            <button type="submit" className="flex-1 px-4 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-500 shadow-lg shadow-blue-500/20">บันทึก</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function TransactionLedger() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [pageSize, setPageSize] = useState(50);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [sortConfig, setSortConfig] = useState<{ key: keyof DBTransaction, direction: 'asc' | 'desc' } | null>(null);

  const { data: txResponse, isLoading, createMutation, updateMutation, deleteMutation } = useTransactions({
    ticker: search.length >= 2 ? search.toUpperCase() : undefined,
    type: typeFilter as CreateTransactionInput['type'] | undefined,
    limit: pageSize,
  });

  const rows: DBTransaction[] = Array.isArray(txResponse) ? txResponse : (txResponse as any)?.data ?? [];

  const sortedRows = [...rows].sort((a, b) => {
    if (!sortConfig) return 0;
    const { key, direction } = sortConfig;
    let aVal = a[key] ?? '';
    let bVal = b[key] ?? '';
    if (aVal < bVal) return direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return direction === 'asc' ? 1 : -1;
    return 0;
  });

  const requestSort = (key: keyof DBTransaction) => {
    setSortConfig({ key, direction: (sortConfig?.key === key && sortConfig.direction === 'asc') ? 'desc' : 'asc' });
  };

  const handleCreate = useCallback(async (data: CreateTransactionInput) => {
    await createMutation.mutateAsync(data);
    setShowForm(false);
  }, [createMutation]);

  const startEdit = useCallback((row: DBTransaction) => {
    const [date, time] = formatForDateTimeLocal(row.executed_at).split('T');
    setEditingId(row.id);
    setEditForm({ ...row, localDate: date, localTime: time });
  }, []);

  const saveEdit = useCallback(async (id: string) => {
    const payload: UpdateTransactionInput = {
      type: editForm.type,
      ticker: editForm.ticker || undefined,
      quantity: editForm.quantity ? parseFloat(String(editForm.quantity)) : undefined,
      price_per_unit: editForm.price_per_unit ? parseFloat(String(editForm.price_per_unit)) : undefined,
      fee: editForm.fee ? parseFloat(String(editForm.fee)) : 0,
      total_amount: parseFloat(String(editForm.total_amount)),
      currency: editForm.currency || 'USD',
      notes: editForm.notes || undefined,
      executed_at: new Date(`${editForm.localDate}T${editForm.localTime}`).toISOString(),
    };
    await updateMutation.mutateAsync({ id, data: payload });
    setEditingId(null);
    setEditForm({});
  }, [editForm, updateMutation]);

  const cancelEdit = useCallback(() => {
    setEditingId(null);
    setEditForm({});
  }, []);

  if (isLoading) return <LoadingSkeleton rows={8} />;

  return (
    <div className="space-y-6">
      {showForm && <AddTransactionForm onSubmit={handleCreate} onClose={() => setShowForm(false)} />}

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-[var(--bg-secondary)] p-4 rounded-2xl border border-[var(--border)]">
        <div className="flex flex-1 gap-4 w-full">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={18} />
            <input className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl pl-11 pr-4 py-2.5 text-sm" placeholder="ค้นหา Ticker..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-sm" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">ทุกประเภท</option>
            {Object.entries(TYPE_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
        <button className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold shadow-lg shadow-blue-500/20" onClick={() => setShowForm(true)}>
          <Plus size={18} /> เพิ่มธุรกรรม
        </button>
      </div>

      <div className="rounded-2xl border border-[var(--border)] shadow-xl overflow-hidden bg-[var(--bg-secondary)]">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead className="bg-[var(--bg-tertiary)]">
              <tr className="border-b border-[var(--border)]">
                <th className="px-5 py-4 text-left text-[11px] font-bold text-[var(--text-muted)] uppercase cursor-pointer" onClick={() => requestSort('executed_at')}>วันที่</th>
                <th className="px-5 py-4 text-left text-[11px] font-bold text-[var(--text-muted)] uppercase cursor-pointer" onClick={() => requestSort('ticker')}>สินทรัพย์</th>
                <th className="px-5 py-4 text-left text-[11px] font-bold text-[var(--text-muted)] uppercase cursor-pointer" onClick={() => requestSort('type')}>ประเภท</th>
                <th className="px-5 py-4 text-right text-[11px] font-bold text-[var(--text-muted)] uppercase">จำนวน</th>
                <th className="px-5 py-4 text-right text-[11px] font-bold text-[var(--text-muted)] uppercase">ราคา/ค่าธรรมเนียม</th>
                <th className="px-5 py-4 text-right text-[11px] font-bold text-[var(--text-muted)] uppercase">ยอดจ่ายจริง</th>
                <th className="px-5 py-4 text-center text-[11px] font-bold text-[var(--text-muted)] uppercase">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {sortedRows.map((row) => {
                const config = TYPE_CONFIG[row.type] || { label: row.type, icon: Wallet, color: '#6b7280', bg: 'rgba(107, 114, 128, 0.1)' };
                const Icon = config.icon;
                const isEditing = editingId === row.id;

                if (isEditing) {
                  return (
                    <tr key={row.id} className="bg-blue-50/50 dark:bg-blue-500/5">
                      <td className="px-5 py-4 min-w-[200px]"><input type="date" className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-lg px-2 py-2 text-xs" value={editForm.localDate} onChange={(e) => setEditForm({ ...editForm, localDate: e.target.value })} /></td>
                      <td className="px-5 py-4"><input className="w-24 bg-[var(--bg-primary)] border border-[var(--border)] rounded-lg px-2 py-2 text-xs font-bold uppercase" value={editForm.ticker ?? ''} onChange={(e) => setEditForm({ ...editForm, ticker: e.target.value.toUpperCase() })} /></td>
                      <td className="px-5 py-4"><select className="bg-[var(--bg-primary)] border border-[var(--border)] rounded-lg px-2 py-2 text-xs" value={editForm.type} onChange={(e) => setEditForm({ ...editForm, type: e.target.value as any })}>{Object.entries(TYPE_CONFIG).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}</select></td>
                      <td className="px-5 py-4"><input type="number" step="any" className="w-28 bg-[var(--bg-primary)] border border-[var(--border)] rounded-lg px-2 py-2 text-xs text-right font-mono" value={editForm.quantity ?? ''} onChange={(e) => setEditForm({ ...editForm, quantity: e.target.value })} /></td>
                      <td className="px-5 py-4">
                        <div className="flex flex-col gap-1 items-end">
                          <input type="number" step="any" className="w-28 bg-[var(--bg-primary)] border border-[var(--border)] rounded-lg px-2 py-2 text-xs text-right font-mono" value={editForm.price_per_unit ?? ''} onChange={(e) => setEditForm({ ...editForm, price_per_unit: e.target.value })} />
                          <input type="number" step="any" className="w-28 bg-[var(--bg-primary)] border border-[var(--border)] rounded-lg px-2 py-1 text-[10px] text-right font-mono" placeholder="Fee" value={editForm.fee ?? ''} onChange={(e) => setEditForm({ ...editForm, fee: e.target.value })} />
                        </div>
                      </td>
                      <td className="px-5 py-4"><input type="number" step="any" className="w-32 bg-[var(--bg-primary)] border border-[var(--border)] rounded-lg px-2 py-2 text-xs text-right font-bold font-mono" value={editForm.total_amount ?? ''} onChange={(e) => setEditForm({ ...editForm, total_amount: e.target.value })} /></td>
                      <td className="px-5 py-4"><div className="flex justify-center gap-1"><button className="p-1.5 rounded-lg bg-emerald-500 text-white" onClick={() => saveEdit(row.id)}><Check size={14} /></button><button className="p-1.5 rounded-lg bg-rose-500 text-white" onClick={cancelEdit}><X size={14} /></button></div></td>
                    </tr>
                  );
                }

                return (
                  <tr key={row.id} className="border-b border-[var(--border)]/50 group hover:bg-[var(--bg-tertiary)]/20 transition-all">
                    <td className="px-5 py-4 whitespace-nowrap text-sm font-bold text-[var(--text-primary)]">{format(new Date(row.executed_at), 'd MMM yy', { locale: th })}</td>
                    <td className="px-5 py-4"><div className="flex items-center gap-2"><div className="w-8 h-8 rounded-lg bg-[var(--bg-primary)] border border-[var(--border)] flex items-center justify-center font-bold text-[10px] text-blue-500">{row.ticker || 'CASH'}</div><span className="text-sm font-bold">{row.ticker || 'CASH'}</span></div></td>
                    <td className="px-5 py-4"><span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold border" style={{ backgroundColor: config.bg, color: config.color, borderColor: `${config.color}30` }}><Icon size={11} /> {config.label}</span></td>
                    <td className="px-5 py-4 text-right font-mono text-sm font-semibold">{row.quantity ? Number(row.quantity).toLocaleString(undefined, { maximumFractionDigits: 8 }) : '—'}</td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex flex-col">
                        <span className="text-sm font-mono font-bold text-[var(--text-primary)]">${Number(row.price_per_unit || 0).toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 4 })}</span>
                        {row.fee > 0 && <span className="text-[10px] text-rose-400 font-mono">Fee: ${row.fee.toLocaleString()}</span>}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right"><span className="text-sm font-bold font-mono bg-[var(--bg-tertiary)] px-2 py-1 rounded-md">${Number(row.total_amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></td>
                    <td className="px-5 py-4 text-center"><div className="flex justify-center gap-1 opacity-0 group-hover:opacity-100"><button className="p-1.5 text-[var(--text-muted)] hover:text-blue-500" onClick={() => startEdit(row)}><Pencil size={14} /></button><button className="p-1.5 text-[var(--text-muted)] hover:text-rose-500" onClick={() => { if(confirm('ลบ?')) deleteMutation.mutate(row.id); }}><Trash2 size={14} /></button></div></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
