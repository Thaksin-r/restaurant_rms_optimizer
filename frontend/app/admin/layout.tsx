import AdminSidebar from '@/components/layout/AdminSidebar';

export const metadata = {
  title: 'Shopkeeper Console — Le Jardin RMS',
  description: 'Operations control center, 0/1 Knapsack optimization, recipe costing & live orders.',
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex bg-[#FDFBF7]">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {children}
      </div>
    </div>
  );
}

