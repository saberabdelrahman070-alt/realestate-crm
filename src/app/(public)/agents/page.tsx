import React from 'react';
import { db } from '@/lib/db';
import { Briefcase, UserCheck, Star, Phone, Mail, Award, CheckCircle } from 'lucide-react';

export const revalidate = 0; // Dynamic

export default async function AgentsPage() {
  // Query all approved agents and count their active listings
  const agents = await db.user.findMany({
    where: {
      role: 'AGENT',
      agentProfile: {
        status: 'APPROVED',
      },
    },
    include: {
      agentProfile: true,
      properties: {
        where: {
          status: 'APPROVED',
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Meet Our Verified Agents</h1>
        <p className="text-base text-gray-500 font-medium">
          Our team of licensed, highly experienced brokers is dedicated to guiding you through every step of your sales, rentals, or commercial lease journey.
        </p>
      </div>

      {agents.length === 0 ? (
        <div className="text-center py-16 bg-white border border-gray-100 rounded-3xl shadow-sm">
          <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-800">No Agents Available</h3>
          <p className="text-sm text-gray-400 mt-2 max-w-sm mx-auto leading-relaxed">
            There are currently no approved broker profiles on the system. Apply to join our agent network.
          </p>
        </div>
      ) : (
        /* Agent Card Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {agents.map((agent) => (
            <div
              key={agent.id}
              className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-all p-6 flex flex-col justify-between space-y-6"
            >
              {/* Profile Meta */}
              <div className="flex gap-4 items-start">
                <img
                  src={agent.avatarUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop'}
                  alt={agent.name}
                  className="w-16 h-16 rounded-full object-cover shrink-0 border border-gray-100 shadow-xs"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-extrabold text-gray-900 text-base leading-none">{agent.name}</h3>
                    <UserCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  </div>
                  <p className="text-xs font-bold text-indigo-600 capitalize">
                    {agent.agentProfile?.specialization}
                  </p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-indigo-400" />
                    {agent.agentProfile?.experienceYears} Years Experience
                  </p>
                </div>
              </div>

              {/* Bio & Listings Stats */}
              <div className="space-y-4">
                <p className="text-xs text-gray-500 font-medium leading-relaxed line-clamp-3">
                  {agent.agentProfile?.bio || 'Dedicated professional helping clients secure luxury apartments, commercial sites, and family villas.'}
                </p>
                
                {/* Statistics block */}
                <div className="grid grid-cols-2 gap-4 bg-indigo-50/50 p-3 rounded-2xl border border-indigo-100/10">
                  <div className="text-center">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Listings</p>
                    <p className="text-base font-extrabold text-indigo-600 mt-0.5">{agent.properties.length}</p>
                  </div>
                  <div className="text-center border-l border-indigo-100/20">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">License</p>
                    <p className="text-[10px] font-extrabold text-gray-700 mt-1 line-clamp-1 truncate max-w-[90px] mx-auto">
                      {agent.agentProfile?.licenseNumber || 'Verified'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Contact Footer */}
              <div className="pt-4 border-t border-gray-100 flex flex-col gap-2 text-xs font-bold text-gray-500">
                <a
                  href={`tel:${agent.phone || 'N/A'}`}
                  className="flex items-center gap-2 hover:text-indigo-600 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <span>{agent.phone || 'Contact Request Required'}</span>
                </a>
                <a
                  href={`mailto:${agent.email}`}
                  className="flex items-center gap-2 hover:text-indigo-600 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <span>{agent.email}</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
