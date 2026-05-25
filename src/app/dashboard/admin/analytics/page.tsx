import React from 'react';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { TrendingUp, DollarSign, Award, Sparkles, Building } from 'lucide-react';

export const revalidate = 0; // Dynamic

export default async function AdminAnalyticsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ADMIN') return null;

  // 1. Fetch All Closed Deals
  const deals = await db.deal.findMany({
    include: {
      property: {
        include: {
          location: true,
        },
      },
      agent: true,
    },
    orderBy: { closedAt: 'desc' },
  });

  // 2. Aggregate statistics
  const totalDeals = deals.length;
  const totalClosedSalesValue = deals.reduce((acc, curr) => acc + curr.finalPrice, 0);
  const totalAgencyRevenue = deals.reduce((acc, curr) => acc + curr.commission, 0);

  // Compute average deal values
  const averageDealValue = totalDeals > 0 ? totalClosedSalesValue / totalDeals : 0;

  const stats = [
    { name: 'Agency Accrued Commissions', value: `${totalAgencyRevenue.toLocaleString()} EGP`, icon: DollarSign, color: 'text-emerald-600 bg-emerald-50' },
    { name: 'Total Real Estate Sales Zoned', value: `${totalClosedSalesValue.toLocaleString()} EGP`, icon: TrendingUp, color: 'text-indigo-600 bg-indigo-50' },
    { name: 'Average Closed Deal Value', value: `${averageDealValue.toLocaleString(undefined, { maximumFractionDigits: 0 })} EGP`, icon: Award, color: 'text-amber-600 bg-amber-50' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Agency-Wide Performance Analytics</h1>
        <p className="text-sm text-gray-500 mt-1">
          Complete financial reporting. Audit closed deals, aggregate earned broker commission fees, and verify agency conversion ratios.
        </p>
      </div>

      {/* Stats counters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.name}
              className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between"
            >
              <div className="space-y-2">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{stat.name}</p>
                <p className="text-2xl font-black text-gray-900">{stat.value}</p>
              </div>
              <div className={`p-4 rounded-xl ${stat.color} shrink-0`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Global Deal Ledger */}
      <div className="space-y-4">
        <h2 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-500" /> Agency Closed Deal Ledger
        </h2>

        {deals.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-center items-center">
            <Building className="w-10 h-10 text-gray-300 mb-2" />
            <p className="text-xs font-semibold text-gray-500">No closed deal logs recorded on the system.</p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-100 text-left text-xs font-semibold text-gray-500">
                <thead className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  <tr>
                    <th scope="col" className="px-6 py-4">Target Property</th>
                    <th scope="col" className="px-6 py-4">Broker Agent</th>
                    <th scope="col" className="px-6 py-4">Deal Type</th>
                    <th scope="col" className="px-6 py-4">Closing Value</th>
                    <th scope="col" className="px-6 py-4">Accrued Commission</th>
                    <th scope="col" className="px-6 py-4">Closing Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {deals.map((deal) => (
                    <tr key={deal.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-gray-900">
                        {deal.property.title}
                        <p className="text-[10px] text-gray-400 font-semibold mt-0.5">{deal.property.location?.neighborhood}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <img
                            src={deal.agent.avatarUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop'}
                            alt={deal.agent.name}
                            className="w-6.5 h-6.5 rounded-full object-cover border border-gray-100 shrink-0"
                          />
                          <span className="font-bold text-gray-800 leading-none">{deal.agent.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                          deal.dealType === 'SALE'
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}>
                          {deal.dealType}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-700">
                        {deal.finalPrice.toLocaleString()} EGP
                      </td>
                      <td className="px-6 py-4 text-emerald-600 font-bold">
                        +{deal.commission.toLocaleString()} EGP
                      </td>
                      <td className="px-6 py-4 text-gray-400 font-medium">
                        {deal.closedAt.toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
