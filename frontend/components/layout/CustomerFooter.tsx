import React from 'react';
import Link from 'next/link';

export default function CustomerFooter() {
  return (
    <footer className="bg-[#1E2321] text-[#E6E2D8] pt-16 pb-12 border-t border-[#2C332F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="space-y-4">
            <h3 className="font-serif text-2xl text-[#FDFBF7] tracking-tight">Le Jardin RMS</h3>
            <p className="text-xs text-[#A8B3AD] leading-relaxed">
              Algorithmic restaurant management platform integrating 0/1 Knapsack inventory optimization, dynamic recipe costing, and real-time culinary order flow.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#FDFBF7] mb-4">Navigation</h4>
            <ul className="space-y-2.5 text-xs text-[#A8B3AD]">
              <li><Link href="/" className="hover:text-white transition-colors">Culinary Experience</Link></li>
              <li><Link href="/menu" className="hover:text-white transition-colors">Seasonal Menu</Link></li>
              <li><Link href="/orders" className="hover:text-white transition-colors">Order Tracking</Link></li>
              <li><Link href="/cart" className="hover:text-white transition-colors">Tasting Cart</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#FDFBF7] mb-4">Operations</h4>
            <ul className="space-y-2.5 text-xs text-[#A8B3AD]">
              <li><Link href="/admin" className="hover:text-white transition-colors">Shopkeeper Console</Link></li>
              <li><Link href="/admin/optimizer" className="hover:text-white transition-colors">Knapsack Optimization Center</Link></li>
              <li><Link href="/admin/inventory" className="hover:text-white transition-colors">Ingredient Intelligence</Link></li>
              <li><Link href="/admin/analytics" className="hover:text-white transition-colors">Pareto & Sales Trends</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#FDFBF7] mb-4">Standards</h4>
            <p className="text-xs text-[#A8B3AD] leading-relaxed">
              Open standards REST APIs with real-time WebSocket telemetry, 5% GST calculation, and deterministic inventory stock protection.
            </p>
            <div className="mt-4 pt-4 border-t border-[#2C332F] text-[11px] text-[#7A8680]">
              Built with Next.js, FastAPI & MySQL.
            </div>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-[#2C332F] flex flex-col md:flex-row items-center justify-between text-xs text-[#7A8680]">
          <p>© 2026 Le Jardin RMS. Full-Stack Restaurant Management & Optimization System.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <span>Server Health: Operational</span>
            <span>Local & Cloud Engine</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

