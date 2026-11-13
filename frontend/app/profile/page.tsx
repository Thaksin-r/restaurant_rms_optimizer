'use client';

import React from 'react';
import CustomerNavbar from '@/components/layout/CustomerNavbar';
import CustomerFooter from '@/components/layout/CustomerFooter';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { User, Mail, Shield, LogOut } from 'lucide-react';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const router = useRouter();

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FDFBF7]">
        <CustomerNavbar />
        <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
          <p className="text-sm text-[#5C6660]">Please sign in to view your profile.</p>
          <button
            onClick={() => router.push('/login')}
            className="px-6 py-2.5 rounded-full bg-[#1B382B] text-white text-xs"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7]">
      <CustomerNavbar />

      <main className="flex-grow max-w-3xl mx-auto px-4 sm:px-6 py-12 w-full">
        <div className="mb-8">
          <span className="text-xs uppercase tracking-widest text-[#C85A32] font-semibold">User Details</span>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1E2321] mt-1">Guest Profile</h1>
        </div>

        <div className="bg-white rounded-2xl border border-[#E6E2D8] p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-4 pb-6 border-b border-[#F7F4EC]">
            <div className="w-14 h-14 rounded-full bg-[#1B382B] text-white flex items-center justify-center font-serif text-2xl font-bold">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="font-serif text-2xl font-medium text-[#1E2321]">{user.username}</h2>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#F7F4EC] text-[#1B382B] uppercase tracking-wider inline-block mt-1">
                {user.role} Account
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div className="p-4 rounded-xl bg-[#F7F4EC] border border-[#E6E2D8] space-y-1">
              <span className="text-[#5C6660]">Email Address</span>
              <div className="font-medium text-[#1E2321] flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#1B382B]" />
                <span>{user.email}</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#F7F4EC] border border-[#E6E2D8] space-y-1">
              <span className="text-[#5C6660]">Customer Identifier</span>
              <div className="font-medium text-[#1E2321] flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#1B382B]" />
                <span>ID #{user.customer_id || user.id}</span>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-[#F7F4EC] flex justify-between items-center">
            {user.role === 'admin' && (
              <button
                onClick={() => router.push('/admin')}
                className="px-5 py-2.5 rounded-full bg-[#1B382B] text-white text-xs font-medium"
              >
                Access Admin Dashboard
              </button>
            )}
            <button
              onClick={() => {
                logout();
                router.push('/');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-red-200 text-red-600 hover:bg-red-50 text-xs font-medium transition-colors ml-auto"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </main>

      <CustomerFooter />
    </div>
  );
}

