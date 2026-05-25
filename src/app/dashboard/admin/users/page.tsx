import React from 'react';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { Users2, Calendar, Phone, Mail } from 'lucide-react';

export const revalidate = 0; // Dynamic

export default async function AdminUsersPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ADMIN') return null;

  // Query all users
  const usersList = await db.user.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">User Account Directory</h1>
        <p className="text-sm text-gray-500 mt-1">
          Complete registry of all registered clients, active agents, and system administrators.
        </p>
      </div>

      {/* Users table */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100 text-left text-xs font-semibold text-gray-500">
            <thead className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              <tr>
                <th scope="col" className="px-6 py-4">Full Name</th>
                <th scope="col" className="px-6 py-4">Email Address</th>
                <th scope="col" className="px-6 py-4">Phone Number</th>
                <th scope="col" className="px-6 py-4">Permissions Role</th>
                <th scope="col" className="px-6 py-4">Joined Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {usersList.map((usr) => (
                <tr key={usr.id} className="hover:bg-gray-50/50 transition-colors">
                  {/* Name with Avatar */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={usr.avatarUrl || 'https://api.dicebear.com/7.x/adventurer/svg?seed=placeholder'}
                        alt={usr.name}
                        className="w-8 h-8 rounded-full border border-gray-100 shrink-0 object-cover"
                      />
                      <span className="font-bold text-gray-950">{usr.name}</span>
                    </div>
                  </td>
                  {/* Email */}
                  <td className="px-6 py-4 text-gray-700">
                    <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-gray-400" /> {usr.email}</span>
                  </td>
                  {/* Phone */}
                  <td className="px-6 py-4 text-gray-500">
                    {usr.phone ? (
                      <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-gray-400" /> {usr.phone}</span>
                    ) : (
                      <span className="text-gray-300">N/A</span>
                    )}
                  </td>
                  {/* Role */}
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase ${
                      usr.role === 'ADMIN'
                        ? 'bg-red-50 text-red-700 border border-red-100'
                        : usr.role === 'AGENT'
                        ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                        : 'bg-gray-50 text-gray-700 border border-gray-200'
                    }`}>
                      {usr.role}
                    </span>
                  </td>
                  {/* Joined Date */}
                  <td className="px-6 py-4 text-gray-400 font-medium">
                    <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-indigo-500" /> {usr.createdAt.toLocaleDateString()}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
