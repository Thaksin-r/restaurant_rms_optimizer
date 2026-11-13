'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import CustomerNavbar from '@/components/layout/CustomerNavbar';
import CustomerFooter from '@/components/layout/CustomerFooter';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Lock, User, Mail, Phone, AlertCircle } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res: any = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          username,
          email,
          phone: phone || null,
          password,
          role: 'customer',
        }),
      });

      login(res.access_token, {
        id: res.user_id,
        username: res.username,
        email: res.email,
        role: res.role,
        customer_id: res.customer_id,
      });

      router.push('/menu');
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please check inputs.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7]">
      <CustomerNavbar />

      <main className="flex-grow flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#E6E2D8] p-8 sm:p-10 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <h1 className="font-serif text-3xl font-medium text-[#1E2321]">Create an Account</h1>
            <p className="text-xs text-[#5C6660]">Join Le Jardin for seamless order tracking and expedited checkout.</p>
          </div>

          {error && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-[#1E2321] font-medium mb-1.5">Username *</label>
              <div className="relative">
                <User className="w-4 h-4 text-[#7A8680] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="alexandervance"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#F7F4EC] border border-[#E6E2D8] text-[#1E2321] focus:outline-none focus:border-[#1B382B]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#1E2321] font-medium mb-1.5">Email Address *</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#7A8680] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alexander@domain.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#F7F4EC] border border-[#E6E2D8] text-[#1E2321] focus:outline-none focus:border-[#1B382B]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#1E2321] font-medium mb-1.5">Phone (Optional)</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#7A8680] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#F7F4EC] border border-[#E6E2D8] text-[#1E2321] focus:outline-none focus:border-[#1B382B]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#1E2321] font-medium mb-1.5">Password *</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#7A8680] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#F7F4EC] border border-[#E6E2D8] text-[#1E2321] focus:outline-none focus:border-[#1B382B]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-[#1B382B] text-white text-xs font-semibold tracking-wide uppercase hover:bg-[#142B21] transition-all disabled:opacity-50 mt-2 shadow-sm"
            >
              {loading ? 'Creating Account...' : 'Complete Registration'}
            </button>
          </form>

          <div className="text-center pt-2 border-t border-[#F7F4EC] text-xs text-[#5C6660]">
            Already have an account?{' '}
            <Link href="/login" className="text-[#1B382B] font-semibold underline">
              Sign In
            </Link>
          </div>
        </div>
      </main>

      <CustomerFooter />
    </div>
  );
}

