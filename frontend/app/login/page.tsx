'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import CustomerNavbar from '@/components/layout/CustomerNavbar';
import CustomerFooter from '@/components/layout/CustomerFooter';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Lock, User, AlertCircle, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res: any = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });

      login(res.access_token, {
        id: res.user_id,
        username: res.username,
        email: res.email,
        role: res.role,
        customer_id: res.customer_id,
      });

      if (res.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/menu');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Please verify your credentials.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7]">
      <CustomerNavbar />

      <main className="flex-grow flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#E6E2D8] p-8 sm:p-10 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="w-10 h-10 rounded-full bg-[#1B382B] text-white flex items-center justify-center mx-auto font-serif text-xl font-bold">
              R
            </div>
            <h1 className="font-serif text-3xl font-medium text-[#1E2321]">Welcome Back</h1>
            <p className="text-xs text-[#5C6660]">Sign in to access your culinary orders and profile.</p>
          </div>

          {error && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-[#1E2321] font-medium mb-1.5">Username or Email</label>
              <div className="relative">
                <User className="w-4 h-4 text-[#7A8680] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin or your_email@domain.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#F7F4EC] border border-[#E6E2D8] text-[#1E2321] focus:outline-none focus:border-[#1B382B]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#1E2321] font-medium mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#7A8680] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#F7F4EC] border border-[#E6E2D8] text-[#1E2321] focus:outline-none focus:border-[#1B382B]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-[#1B382B] text-white text-xs font-semibold tracking-wide uppercase hover:bg-[#142B21] transition-all disabled:opacity-50 mt-2 shadow-sm"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          {/* Quick Demo Credentials Help */}
          <div className="p-3 bg-[#F7F4EC] rounded-lg border border-[#E6E2D8] text-[11px] text-[#5C6660] space-y-1">
            <span className="font-semibold text-[#1E2321] block">Default Demo Credentials:</span>
            <div className="flex justify-between">
              <span>Admin: <code className="text-[#1B382B] font-mono">admin</code> / <code className="text-[#1B382B] font-mono">admin123</code></span>
            </div>
            <div className="flex justify-between">
              <span>Customer: <code className="text-[#1B382B] font-mono">demo_customer</code> / <code className="text-[#1B382B] font-mono">customer123</code></span>
            </div>
          </div>

          <div className="text-center pt-2 border-t border-[#F7F4EC] text-xs text-[#5C6660]">
            Don&apos;t have an account yet?{' '}
            <Link href="/register" className="text-[#1B382B] font-semibold underline">
              Register now
            </Link>
          </div>
        </div>
      </main>

      <CustomerFooter />
    </div>
  );
}

