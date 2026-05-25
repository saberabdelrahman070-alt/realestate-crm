import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';

export const revalidate = 0; // Dynamic rendering

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-50 text-gray-900">
      {/* 1. Sidebar on Left */}
      <DashboardSidebar user={user} />

      {/* 2. Main Content Area on Right */}
      <div className="flex flex-col flex-1 h-full overflow-hidden">
        {/* Top Header Bar for dashboard status / breadcrumbs */}
        <header className="bg-white border-b border-gray-100 px-8 py-4 flex items-center justify-between shrink-0 shadow-xs">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-400">Dashboard Panel</span>
            <span className="text-xs text-gray-300">/</span>
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">{user.role.toLowerCase()} portal</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-gray-500 bg-gray-100 border border-gray-200/50 px-2.5 py-1 rounded-lg">
              Session Live
            </span>
          </div>
        </header>

        {/* Dynamic Inner Page Scroll Container */}
        <main className="flex-1 overflow-y-auto p-8 bg-gray-50/50 scrollbar-thin">
          {children}
        </main>
      </div>
    </div>
  );
}
