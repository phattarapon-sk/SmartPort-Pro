'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Database } from '@/types/database.types';
import { appToast as toast } from '@/store/useNotificationStore';

type Watchlist = Database['public']['Tables']['watchlists']['Row'];

export function useWatchlist() {
  const queryClient = useQueryClient();

  const query = useQuery<Watchlist[]>({
    queryKey: ['watchlist'],
    queryFn: async () => {
      const res = await fetch('/api/watchlist');
      if (!res.ok) throw new Error('Failed to fetch watchlist');
      return res.json();
    },
    staleTime: 5 * 60 * 1000,
  });

  const addMutation = useMutation({
    mutationFn: async (ticker: string) => {
      const res = await fetch('/api/watchlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticker }),
      });
      if (!res.ok) throw new Error('Failed to add to watchlist');
      return res.json();
    },
    onSuccess: (_, ticker) => toast.success(`เพิ่ม ${ticker} เข้า Watchlist แล้ว`),
    onError: () => toast.error('เกิดข้อผิดพลาดในการเพิ่มเข้า Watchlist'),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['watchlist'] }),
  });

  const removeMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/watchlist/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to remove from watchlist');
    },
    onSuccess: () => toast.success('ลบออกจาก Watchlist แล้ว'),
    onError: () => toast.error('เกิดข้อผิดพลาดในการลบออกจาก Watchlist'),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['watchlist'] }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: { target_price?: number; alert_enabled?: boolean } }) => {
      const res = await fetch(`/api/watchlist/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update watchlist item');
      return res.json();
    },
    onSuccess: () => toast.success('อัปเดตการตั้งค่า Watchlist แล้ว'),
    onError: () => toast.error('เกิดข้อผิดพลาดในการอัปเดต Watchlist'),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['watchlist'] }),
  });

  return { ...query, addMutation, removeMutation, updateMutation };
}
