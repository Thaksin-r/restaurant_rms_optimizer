'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  LayoutDashboard,
  ShoppingBag,
  UtensilsCrossed,
  Package,
  Cpu,
  BarChart3,
  Users,
  Settings,
  LogOut,
  ExternalLink,
  ChefHat
} from 'lucide-react';

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const links = [
    { name: 'Overview', href: '/admin', icon: LayoutDashboard },
    { name: 'Live Orders', href: '/admin/orders', icon: ShoppingBag },
    { name: 'Menu Catalog', href: '/admin/menu', icon: UtensilsCrossed },
    { name: 'Inventory & Stock', href: '/admin/inventory', icon: Package },
    { name: 'Recipes & Costs', href: '/admin/recipes', icon: ChefHat },
    { name: 'Optimization Center', href: '/admin/optimizer', icon: Cpu, badge: 'DP' },
    { name: 'Sales & Pareto', href: '/admin/analytics', icon: BarChart3 },
    { name: 'Customers', href: '/admin/customers', icon: Users },
    { name: 'Store Settings', href: '/admin/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-[#1E2321] text-[#E6E2D8] flex flex-col justify-between shrink-0 border-r border-[#2C332F] min-h-screen">
      <div>
        {/* Brand Header */}
        <div className="h-20 flex items-center px-6 border-b border-[#2C332F]">
          <Link href="/admin" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#C85A32] flex items-center justify-center text-white font-serif font-bold text-lg">
              K
            </div>
            <div>
              <div className="font-serif text-lg font-medium text-white tracking-tight leading-tight">
                RMS Console
              </div>
              <div className="text-[10px] text-[#A8B3AD] uppercase tracking-wider">
                Shopkeeper Mode
              </div>
            </div>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="p-4 space-y-1.5 text-xs font-sans">
          {links.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg transition-all ${
                  active
                    ? 'bg-[#1B382B] text-white font-semibold'
                    : 'text-[#A8B3AD] hover:bg-[#2C332F] hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 text-[#D1CCBF]" />
                  <span>{link.name}</span>
                </div>
                {link.badge && (
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#C85A32] text-white">
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer controls */}
      <div className="p-4 border-t border-[#2C332F] space-y-3">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between px-3.5 py-2 rounded-lg bg-[#2C332F] text-xs text-[#D1CCBF] hover:text-white transition-colors"
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open Customer Portal</span>
          </span>
          <span className="text-[10px] text-[#A8B3AD]">Live ↗</span>
        </Link>

        <div className="flex items-center justify-between px-3.5 pt-2">
          <div className="text-[11px] text-[#A8B3AD]">
            Signed in as <span className="text-white font-medium">{user?.username || 'Admin'}</span>
          </div>
          <button
            onClick={() => {
              logout();
              router.push('/login');
            }}
            title="Sign Out"
            className="text-[#A8B3AD] hover:text-rose-400 p-1"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

