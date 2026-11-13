'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { ShoppingBag, User as UserIcon, Shield, Menu as MenuIcon, X } from 'lucide-react';

export default function CustomerNavbar() {
  const pathname = usePathname();
  const { itemCount } = useCart();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navLinks = [
    { name: 'Dining Menu', href: '/menu' },
    { name: 'My Orders', href: '/orders' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#FDFBF7]/90 backdrop-blur-md border-b border-[#E6E2D8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-full bg-[#1B382B] flex items-center justify-center text-[#FDFBF7] font-serif text-xl font-bold shadow-sm transition-transform group-hover:scale-105">
              R
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-2xl tracking-tight text-[#1E2321] font-medium leading-none">
                Le Jardin RMS
              </span>
              <span className="text-xs uppercase tracking-widest text-[#5C6660] mt-1 font-sans">
                Fine Dining & Kitchen Ops
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm tracking-wide transition-colors ${
                    active
                      ? 'text-[#1B382B] font-semibold border-b-2 border-[#1B382B] pb-1'
                      : 'text-[#5C6660] hover:text-[#1E2321]'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Action Icons */}
          <div className="hidden md:flex items-center gap-5">
            {user?.role === 'admin' && (
              <Link
                href="/admin"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1B382B]/10 text-[#1B382B] text-xs font-medium hover:bg-[#1B382B]/20 transition-all"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Shopkeeper Console</span>
              </Link>
            )}

            {/* Cart Icon */}
            <Link
              href="/cart"
              className="relative p-2.5 rounded-full text-[#1E2321] hover:bg-[#F7F4EC] transition-colors border border-[#E6E2D8]"
            >
              <ShoppingBag className="w-5 h-5 text-[#1B382B]" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#C85A32] text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm animate-pulse">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* User Profile / Login */}
            {user ? (
              <div className="flex items-center gap-3">
                <Link
                  href="/profile"
                  className="flex items-center gap-2 text-sm text-[#1E2321] hover:text-[#1B382B] font-medium"
                >
                  <UserIcon className="w-4 h-4 text-[#5C6660]" />
                  <span>{user.username}</span>
                </Link>
                <button
                  onClick={logout}
                  className="text-xs text-[#5C6660] hover:text-[#C85A32] underline ml-1"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="text-sm font-medium text-[#1E2321] hover:text-[#1B382B]"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-full bg-[#1B382B] text-[#FDFBF7] text-sm font-medium hover:bg-[#142B21] transition-shadow shadow-sm"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu trigger */}
          <div className="md:hidden flex items-center gap-3">
            <Link href="/cart" className="relative p-2 text-[#1E2321]">
              <ShoppingBag className="w-5 h-5 text-[#1B382B]" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#C85A32] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Link>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 text-[#1E2321]"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#FDFBF7] border-b border-[#E6E2D8] px-4 pt-3 pb-6 space-y-4">
          <Link
            href="/menu"
            onClick={() => setMobileOpen(false)}
            className="block text-base font-medium text-[#1E2321] py-2"
          >
            Dining Menu
          </Link>
          <Link
            href="/orders"
            onClick={() => setMobileOpen(false)}
            className="block text-base font-medium text-[#1E2321] py-2"
          >
            My Orders
          </Link>
          {user?.role === 'admin' && (
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="block text-base font-medium text-[#1B382B] py-2"
            >
              Shopkeeper Console
            </Link>
          )}
          <div className="pt-4 border-t border-[#E6E2D8] flex items-center justify-between">
            {user ? (
              <div className="flex items-center justify-between w-full">
                <span className="text-sm font-medium text-[#1E2321]">{user.username}</span>
                <button onClick={logout} className="text-sm text-[#C85A32]">
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex gap-4 w-full">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 py-2 text-center text-sm border border-[#E6E2D8] rounded-full"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 py-2 text-center text-sm bg-[#1B382B] text-white rounded-full"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

