'use client';

import { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Zap, Bell, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

interface PriceAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  ticker: string;
  currentPrice: number;
  initialPrice?: number;
  onSave: (price: number) => void;
}

export function PriceAlertModal({ 
  isOpen, 
  onClose, 
  ticker, 
  currentPrice, 
  initialPrice, 
  onSave 
}: PriceAlertModalProps) {
  const [price, setPrice] = useState<string>(initialPrice?.toString() || '');
  const [percentage, setPercentage] = useState<string>('0');

  useEffect(() => {
    if (initialPrice) {
      setPrice(initialPrice.toString());
      const diff = ((initialPrice - currentPrice) / currentPrice) * 100;
      setPercentage(diff.toFixed(2));
    } else {
      setPrice(currentPrice.toString());
      setPercentage('0');
    }
  }, [initialPrice, currentPrice, isOpen]);

  const handlePriceChange = (val: string) => {
    setPrice(val);
    const p = parseFloat(val);
    if (!isNaN(p) && currentPrice > 0) {
      const diff = ((p - currentPrice) / currentPrice) * 100;
      setPercentage(diff.toFixed(2));
    }
  };

  const handlePercentageChange = (pct: string) => {
    setPercentage(pct);
    const p = parseFloat(pct);
    if (!isNaN(p)) {
      const newPrice = currentPrice * (1 + p / 100);
      setPrice(newPrice.toFixed(2));
    }
  };

  const handleSave = () => {
    const p = parseFloat(price);
    if (!isNaN(p)) {
      onSave(p);
      onClose();
    }
  };

  const isAbove = parseFloat(percentage) >= 0;

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] animate-in fade-in duration-300" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-md bg-[var(--bg-secondary)] border border-[var(--border)] rounded-3xl shadow-2xl z-[101] overflow-hidden animate-in zoom-in-95 fade-in duration-300">
          <div className="relative p-8">
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-[var(--bg-tertiary)] transition-colors text-[var(--text-muted)]"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-[var(--accent-gold)]/10 flex items-center justify-center text-[var(--accent-gold)] border border-[var(--accent-gold)]/20 shadow-inner">
                <Zap size={24} />
              </div>
              <div>
                <Dialog.Title className="text-xl font-black text-[var(--text-primary)]">ตั้งเตือนราคา SmartPort</Dialog.Title>
                <Dialog.Description className="text-sm text-[var(--text-muted)] font-medium">แจ้งเตือนคุณเมื่อ {ticker} ถึงราคาที่กำหนด</Dialog.Description>
              </div>
            </div>

            <div className="space-y-6">
              {/* Price Stats */}
              <div className="p-5 bg-[var(--bg-tertiary)]/50 rounded-2xl border border-[var(--border)] flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest mb-1">ราคาปัจจุบัน</div>
                  <div className="text-2xl font-black text-[var(--text-primary)] tabular-nums">${currentPrice.toLocaleString()}</div>
                </div>
                <div className={`text-right ${isAbove ? 'text-[var(--accent-green)]' : 'text-[var(--accent-red)]'}`}>
                  <div className="text-[10px] font-bold opacity-70 uppercase tracking-widest mb-1">ส่วนต่าง</div>
                  <div className="flex items-center gap-1.5 font-black text-lg justify-end">
                    {isAbove ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                    {isAbove ? '+' : ''}{percentage}%
                  </div>
                </div>
              </div>

              {/* Input Area */}
              <div className="space-y-4">
                <div className="relative group">
                  <label className="block text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider mb-2 ml-1">กำหนดราคาเป้าหมาย (USD)</label>
                  <div className="relative">
                    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] group-focus-within:text-[var(--accent-blue)] transition-colors">
                      <DollarSign size={20} />
                    </div>
                    <input 
                      type="number" 
                      value={price}
                      onChange={(e) => handlePriceChange(e.target.value)}
                      className="w-full h-16 pl-12 pr-6 bg-[var(--bg-tertiary)] border-2 border-[var(--border)] focus:border-[var(--accent-blue)] rounded-2xl text-xl font-black text-[var(--text-primary)] transition-all outline-none"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {[-5, -2, 2, 5].map((pct) => (
                    <button
                      key={pct}
                      onClick={() => handlePercentageChange(pct.toString())}
                      className="h-12 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-primary)] font-bold text-xs hover:border-[var(--accent-blue)] hover:bg-[var(--accent-blue)]/5 transition-all active:scale-95"
                    >
                      {pct > 0 ? '+' : ''}{pct}% จากปัจจุบัน
                    </button>
                  ))}
                </div>
              </div>

              {/* Warning/Info */}
              <div className="flex gap-3 p-4 bg-[var(--accent-blue)]/5 rounded-xl border border-[var(--accent-blue)]/10 text-[var(--accent-blue)] text-[11px] font-medium leading-relaxed">
                <div className="shrink-0 mt-0.5"><Bell size={14} /></div>
                <div>เราจะส่งการแจ้งเตือนไปยังแอปและอีเมลของคุณเมื่อราคา {ticker} {isAbove ? 'ทะลุขึ้นไปถึง' : 'ลดลงมาถึง'} ${parseFloat(price || '0').toLocaleString()}</div>
              </div>

              <div className="flex gap-3 pt-4">
                <Dialog.Close asChild>
                  <button className="flex-1 h-14 rounded-2xl bg-[var(--bg-tertiary)] text-[var(--text-primary)] font-black text-sm hover:bg-[var(--bg-secondary)] border border-[var(--border)] transition-all active:scale-95">
                    ยกเลิก
                  </button>
                </Dialog.Close>
                <button 
                  onClick={handleSave}
                  className="flex-[2] h-14 rounded-2xl bg-[var(--accent-blue)] text-white font-black text-sm shadow-xl shadow-blue-500/25 hover:scale-[1.02] active:scale-95 transition-all"
                >
                  ยืนยันการตั้งเตือน
                </button>
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
