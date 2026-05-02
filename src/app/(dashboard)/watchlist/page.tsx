'use client';
import { useWatchlist } from '@/hooks/useWatchlist';
import { useQueryClient } from '@tanstack/react-query';
import { EmptyState } from '@/components/shared/EmptyState';
import { LoadingSkeleton } from '@/components/shared/LoadingSkeleton';
import { Bookmark, Trash2, Bell, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { th } from 'date-fns/locale';
import { StockSearchInput } from '@/components/shared/StockSearchInput';

export default function WatchlistPage() {
  const { data: watchlist, isLoading, addMutation, removeMutation, updateMutation } = useWatchlist();
  const queryClient = useQueryClient();

  const handleSelect = (ticker: string) => {
    addMutation.mutate(ticker);
  };

  return (
    <div className="flex flex-col gap-8 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-[var(--text-primary)] mb-2">Watchlist</h1>
          <p className="text-[var(--text-muted)]">ติดตามหุ้นที่คุณสนใจและตั้งเตือนราคา</p>
        </div>

        <div className="max-w-sm w-full">
          <StockSearchInput onSelect={handleSelect} placeholder="พิมพ์ชื่อหุ้น หรือ Ticker เพื่อเพิ่ม..." />
          {addMutation.isPending && (
            <p className="text-[10px] text-[var(--accent-blue)] mt-1 ml-1 animate-pulse">กำลังเพิ่มหุ้นเข้า Watchlist...</p>
          )}
        </div>
      </div>

      {isLoading ? (
        <LoadingSkeleton rows={5} />
      ) : !watchlist || watchlist.length === 0 ? (
        <div className="card">
          <EmptyState 
            title="ยังไม่มีหุ้นใน Watchlist" 
            description="เพิ่มหุ้นที่คุณสนใจเพื่อเริ่มติดตามความเคลื่อนไหว"
            icon={<Bookmark size={40} />}
          />
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="data-table w-full">
              <thead className="bg-[var(--bg-tertiary)]/50">
                <tr>
                  <th className="pl-6">Ticker</th>
                  <th>วันที่เพิ่ม</th>
                  <th className="text-right">ราคาเป้าหมาย</th>
                  <th className="text-center">แจ้งเตือน</th>
                  <th className="text-right pr-6">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {watchlist.map((item) => (
                  <tr key={item.id} className="data-row">
                    <td className="pl-6">
                      <Link href={`/stock/${item.ticker}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                        <div className="w-8 h-8 rounded-full bg-white border border-[var(--border)] flex items-center justify-center p-1 shadow-sm shrink-0">
                          <img 
                            src={`https://images.financialmodelingprep.com/symbol/${item.ticker}.png`} 
                            alt={item.ticker}
                            className="w-full h-full object-contain"
                            onError={(e) => (e.currentTarget.src = `https://ui-avatars.com/api/?name=${item.ticker}&background=random`)}
                          />
                        </div>
                        <span className="font-display font-bold text-lg text-[var(--accent-blue)] hover:underline flex items-center gap-1.5">
                          {item.ticker} <ExternalLink size={14} />
                        </span>
                      </Link>
                    </td>
                    <td className="text-[var(--text-muted)]">
                      {format(new Date(item.added_at), 'd MMM yyyy', { locale: th })}
                    </td>
                    <td className="text-right">
                      <input 
                        type="number" 
                        className="w-24 px-2 py-1 text-right bg-transparent border-b border-transparent hover:border-[var(--border)] focus:border-[var(--accent-blue)] transition-colors"
                        placeholder="ไม่ตั้ง"
                        defaultValue={item.target_price || ''}
                        onBlur={(e) => {
                          const val = parseFloat(e.target.value);
                          if (val !== item.target_price && !isNaN(val)) {
                            updateMutation.mutate({ id: item.id, data: { target_price: val } });
                          } else if (e.target.value === '' && item.target_price) {
                             updateMutation.mutate({ id: item.id, data: { target_price: null as any } });
                          }
                        }}
                      />
                    </td>
                    <td className="text-center">
                      <button 
                        className={`btn-icon ${item.alert_enabled ? 'text-[var(--accent-gold)]' : 'text-[var(--text-muted)] opacity-50'}`}
                        onClick={() => updateMutation.mutate({ id: item.id, data: { alert_enabled: !item.alert_enabled } })}
                        title={item.alert_enabled ? "ปิดแจ้งเตือน" : "เปิดแจ้งเตือน"}
                      >
                        <Bell size={18} fill={item.alert_enabled ? 'currentColor' : 'none'} />
                      </button>
                    </td>
                    <td className="text-right pr-6">
                      <button 
                        className="btn-icon danger"
                        onClick={() => removeMutation.mutate(item.id)}
                        disabled={removeMutation.isPending}
                        title="ลบ"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
