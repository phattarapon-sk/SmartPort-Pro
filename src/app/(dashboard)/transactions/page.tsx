'use client';

import { TransactionLedger } from '@/components/dashboard/TransactionLedger';

export default function TransactionsPage() {
  return (
    <div className="flex flex-col gap-8 pb-12">
      <div>
        <h1 className="text-3xl font-display font-bold text-[var(--text-primary)] mb-2">ประวัติธุรกรรม</h1>
        <p className="text-[var(--text-muted)]">จัดการ ซื้อ ขาย ปันผล และการฝากถอนเงิน</p>
      </div>

      <div>
        <TransactionLedger />
      </div>
    </div>
  );
}
