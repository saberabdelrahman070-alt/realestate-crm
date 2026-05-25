import React from 'react';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { TrendingUp, Award, DollarSign, Sparkles, AlertCircle } from 'lucide-react';

export const revalidate = 0; // Dynamic

export default async function AgentAnalyticsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const agentId = user.id;

  // 1. Fetch Closed Deals
  const deals = await db.deal.findMany({
    where: { agentId },
    include: {
      property: {
        include: {
          location: true,
        },
      },
    },
    orderBy: { closedAt: 'desc' },
  });

  // 2. Aggregate earnings & values
  const totalClosedDealsCount = deals.length;
  const totalDealValue = deals.reduce((acc, curr) => acc + curr.finalPrice, 0);
  const totalCommissionEarned = deals.reduce((acc, curr) => acc + curr.commission, 0);

  // Calculate some fun conversion stats
  const totalLeads = await db.lead.count({ where: { assignedAgentId: agentId } });
  const conversionRate = totalLeads > 0 ? (totalClosedDealsCount / totalLeads) * 100 : 0;

  const stats = [
    { name: 'Total Commission Earned', value: `${totalCommissionEarned.toLocaleString()} EGP`, icon: DollarSign, color: 'text-emerald-600 bg-emerald-50' },
    { name: 'Total Closed Deal Value', value: `${totalDealValue.toLocaleString()} EGP`, icon: TrendingUp, color: 'text-indigo-600 bg-indigo-50' },
    { name: 'Conversion Rate', value: `${conversionRate.toFixed(1)}%`, icon: Award, color: 'text-amber-600 bg-amber-50' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Performance Analytics & Earnings</h1>
        <p className="text-sm text-gray-500 mt-1">
          Review your closed sales pipelines, accrued commissions, and lead generation conversion rates.
        </p>
      </div>

      {/* Analytics counter blocks */}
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

      {/* Closed Deals log list */}
      <div className="space-y-4">
        <h2 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-500" /> Closed Deal Ledger
        </h2>

        {deals.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-center items-center">
            <AlertCircle className="w-10 h-10 text-gray-300 mb-2" />
            <p className="text-xs font-semibold text-gray-500">No closed deal logs recorded in your folder.</p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-100 text-left text-xs font-semibold text-gray-500">
                <thead className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  <tr>
                    <th scope="col" className="px-6 py-4">Target Property</th>
                    <th scope="col" className="px-6 py-4">Deal Type</th>
                    <th scope="col" className="px-6 py-4">Closing Price</th>
                    <th scope="col" className="px-6 py-4">Accrued Commission</th>
                    <th scope="col" className="px-6 py-4">Closed Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {deals.map((deal) => (
                    <tr key={deal.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-gray-900">
                        {deal.property.title}
                        <p className="text-[10px] text-gray-400 font-semibold mt-0.5">{deal.property.location.neighborhood}</p>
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
