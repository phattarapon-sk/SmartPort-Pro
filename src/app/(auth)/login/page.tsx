'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
import { BarChart2 } from 'lucide-react';
import { toast } from 'sonner';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
      toast.error('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
      setLoading(false);
    } else {
      toast.success('เข้าสู่ระบบสำเร็จ');
      router.push('/');
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] p-4">
      <div className="card w-full max-w-md p-8 flex flex-col gap-6">
        <div className="flex flex-col items-center text-center gap-2 mb-2">
          <div className="w-12 h-12 bg-gradient-to-br from-[var(--accent-blue)] to-purple-600 rounded-xl text-white flex items-center justify-center shadow-lg">
            <BarChart2 size={24} />
          </div>
          <h1 className="text-2xl font-bold mt-2">เข้าสู่ระบบ</h1>
          <p className="text-[var(--text-muted)] text-sm">Smart Portfolio & Market Intelligence</p>
        </div>

        {error && (
          <div className="p-3 bg-[var(--accent-red)]/10 border border-[var(--accent-red)]/30 text-[var(--accent-red)] rounded-md text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div className="form-row">
            <label htmlFor="email">อีเมล</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <div className="form-row">
            <label htmlFor="password">รหัสผ่าน</label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary w-full mt-2" 
            disabled={loading}
          >
            {loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
          </button>
        </form>

        <div className="text-center text-sm text-[var(--text-muted)] mt-2">
          ยังไม่มีบัญชี?{' '}
          <Link href="/register" className="text-[var(--accent-blue)] hover:underline">
            สมัครสมาชิก
          </Link>
        </div>
      </div>
    </div>
  );
}
