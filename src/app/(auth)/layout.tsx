import React from 'react';
import Link from 'next/link';
import { Home } from 'lucide-react';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-gray-50">
      <div className="sm:mx-auto sm:w-full sm:max-w-md flex flex-col items-center">
        <Link href="/" className="flex items-center gap-2 text-indigo-600 font-bold text-2xl tracking-tight mb-6">
          <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
            <Home className="w-6 h-6" />
          </div>
          <span>EstatePro<span className="text-gray-900 font-semibold">CRM</span></span>
        </Link>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl shadow-gray-100 sm:rounded-2xl sm:px-10 border border-gray-100/50">
          {children}
        </div>
      </div>
    </div>
  );
}
