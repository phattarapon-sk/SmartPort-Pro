'use client';

import { use, useEffect } from 'react';
import { StockAnalysisPage } from '@/components/dashboard/StockAnalysisPage';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export default function StockPage({ params }: { params: Promise<{ ticker: string }> }) {
  const resolvedParams = use(params);
  const ticker = resolvedParams.ticker.toUpperCase();
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.push('/login');
      }
    });
  }, [router]);

  return (
    <div className="min-h-screen">
      <StockAnalysisPage ticker={ticker} />
    </div>
  );
}
