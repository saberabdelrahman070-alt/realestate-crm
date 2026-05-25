import React from 'react';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { Users2, ShieldAlert, Award } from 'lucide-react';
import AgentApprovalButtons from '@/components/dashboard/AgentApprovalButtons';

export const revalidate = 0; // Dynamic

export default async function AdminAgentsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ADMIN') return null;

  // Query all agent users
  const agents = await db.user.findMany({
    where: { role: 'AGENT' },
    include: { agentProfile: true },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Agent Profile Approvals</h1>
        <p className="text-sm text-gray-500 mt-1">
          Review, approve, or reject broker license applications before they can publish active listings.
        </p>
      </div>

      {agents.length === 0 ? (
        <div className="text-center py-20 bg-white border border-gray-100 rounded-3xl shadow-sm">
          <Users2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-800">No Agent Accounts Registered</h3>
          <p className="text-sm text-gray-400 mt-2 max-w-sm mx-auto leading-relaxed">
            There are currently no agent applications registered on the CRM.
          </p>
        </div>
      ) : (
        /* Agents Table */
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100 text-left text-xs font-semibold text-gray-500">
              <thead className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                <tr>
                  <th scope="col" className="px-6 py-4">Agent Profile</th>
                  <th scope="col" className="px-6 py-4">Bio / Specialization</th>
                  <th scope="col" className="px-6 py-4">License Code</th>
                  <th scope="col" className="px-6 py-4">Approval State</th>
                  <th scope="col" className="px-6 py-4 text-right">Moderator Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {agents.map((agent) => {
                  const profile = agent.agentProfile;
                  return (
                    <tr key={agent.id} className="hover:bg-gray-50/50 transition-colors">
                      {/* Name / Contact */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={agent.avatarUrl || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&h=100&fit=crop'}
                            alt={agent.name}
                            className="w-10 h-10 rounded-full object-cover border border-gray-100 shrink-0"
                          />
                          <div>
                            <p className="font-bold text-gray-900 text-sm leading-none">{agent.name}</p>
                            <p className="text-[10px] text-gray-400 mt-1">{agent.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Bio & Spec */}
                      <td className="px-6 py-4 max-w-[280px]">
                        <div className="space-y-1">
                          <p className="font-bold text-indigo-600 capitalize">
                            {profile?.specialization || 'N/A'} &bull; {profile?.experienceYears || 0} Years Exp
                          </p>
                          <p className="text-[10px] text-gray-400 font-medium leading-relaxed line-clamp-2">
                            {profile?.bio || 'No profile bio provided.'}
                          </p>
                        </div>
                      </td>

                      {/* License */}
                      <td className="px-6 py-4 font-mono font-bold text-gray-700">
                        {profile?.licenseNumber || 'None'}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                          profile?.status === 'APPROVED'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                            : profile?.status === 'PENDING'
                            ? 'bg-amber-50 text-amber-700 border-amber-100 animate-pulse'
                            : 'bg-red-50 text-red-700 border-red-100'
                        }`}>
                          {profile?.status || 'PENDING'}
                        </span>
                      </td>

                      {/* Inline Actions */}
                      <td className="px-6 py-4 text-right">
                        {profile ? (
                          <AgentApprovalButtons
                            profileId={profile.id}
                            currentStatus={profile.status}
                          />
                        ) : (
                          <span className="text-xs text-gray-300">No profile created</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
