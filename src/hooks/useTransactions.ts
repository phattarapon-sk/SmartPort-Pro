'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Database } from '@/types/database.types';
import type { CreateTransactionInput, UpdateTransactionInput, TransactionFilterInput } from '@/lib/validators/transaction.schema';
import { appToast as toast } from '@/store/useNotificationStore';

type DBTransaction = Database['public']['Tables']['transactions']['Row'];

export function useTransactions(filters?: Partial<TransactionFilterInput>) {
  const queryClient = useQueryClient();

  const query = useQuery<DBTransaction[]>({
    queryKey: ['transactions', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.ticker) params.set('ticker', filters.ticker);
      if (filters?.type) params.set('type', filters.type);
      if (filters?.from) params.set('from', filters.from);
      if (filters?.to) params.set('to', filters.to);
      if (filters?.page) params.set('page', String(filters.page));
      if (filters?.limit) params.set('limit', String(filters.limit));
      const res = await fetch(`/api/transactions?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch transactions');
      const json = await res.json();
      return Array.isArray(json) ? json : (json.data ?? []);
    },
    staleTime: 60 * 1000,
  });

  const createMutation = useMutation({
    mutationFn: async (input: CreateTransactionInput) => {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        const text = await res.text();
        let message = 'Failed to create transaction';
        try {
          const err = JSON.parse(text);
          if (typeof err.error === 'object' && err.error !== null) {
            message = Object.entries(err.error)
              .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
              .join('; ');
          } else {
            message = err.error ?? message;
          }
        } catch {
          message = res.statusText || message;
        }
        throw new Error(message);
      }
      return res.json() as Promise<DBTransaction>;
    },
    onMutate: async (newTx) => {
      await queryClient.cancelQueries({ queryKey: ['transactions'] });
      const prev = queryClient.getQueryData<DBTransaction[]>(['transactions']);
      queryClient.setQueryData<DBTransaction[]>(['transactions'], (old) => [
        ...(old ?? []),
        { id: 'optimistic', user_id: '', created_at: new Date().toISOString(), ...newTx } as DBTransaction,
      ]);
      return { prev };
    },
    onError: (err: any, _vars, ctx) => {
      queryClient.setQueryData(['transactions'], ctx?.prev);
      toast.error(err.message || 'เกิดข้อผิดพลาดในการเพิ่มธุรกรรม');
    },
    onSuccess: () => {
      toast.success('เพิ่มธุรกรรมเรียบร้อยแล้ว');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['portfolio'] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateTransactionInput }) => {
      const res = await fetch(`/api/transactions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const text = await res.text();
        let message = 'Failed to update transaction';
        try {
          const err = JSON.parse(text);
          if (typeof err.error === 'object' && err.error !== null) {
            message = Object.entries(err.error)
              .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
              .join('; ');
          } else {
            message = err.error ?? message;
          }
        } catch {
          // If not valid JSON, use status text
          message = res.statusText || message;
        }
        throw new Error(message);
      }
      return res.json() as Promise<DBTransaction>;
    },
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ['transactions'] });
      const prev = queryClient.getQueryData<DBTransaction[]>(['transactions']);
      queryClient.setQueryData<DBTransaction[]>(['transactions'], (old) =>
        (old ?? []).map((tx) => (tx.id === id ? { ...tx, ...data } : tx))
      );
      return { prev };
    },
    onError: (err: any, _vars, ctx) => {
      queryClient.setQueryData(['transactions'], ctx?.prev);
      toast.error(err.message || 'เกิดข้อผิดพลาดในการแก้ไขธุรกรรม');
    },
    onSuccess: () => {
      toast.success('อัปเดตธุรกรรมเรียบร้อยแล้ว');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['portfolio'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete transaction');
    },
    onError: () => {
      toast.error('เกิดข้อผิดพลาดในการลบธุรกรรม');
    },
    onSuccess: () => {
      toast.success('ลบธุรกรรมเรียบร้อยแล้ว');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['portfolio'] });
    },
  });

  return { ...query, createMutation, updateMutation, deleteMutation };
}
