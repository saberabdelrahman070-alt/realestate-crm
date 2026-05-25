import React from 'react';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { ShieldAlert, Hourglass, CheckCircle } from 'lucide-react';

export const revalidate = 0; // Dynamic

export default async function AgentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  if (user.role !== 'AGENT' && user.role !== 'ADMIN') {
    redirect('/dashboard/client');
  }

  // Fetch full Agent profile to check approval status
  const profile = await db.agentProfile.findUnique({
    where: { userId: user.id },
  });

  // If agent has no profile (e.g. Admin acting as agent), let them pass.
  // Otherwise, if profile is PENDING or REJECTED, show notice instead of dashboard.
  if (profile && profile.status !== 'APPROVED') {
    return (
      <div className="max-w-3xl mx-auto py-12 space-y-8 animate-fadeIn">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Agent Verification</h1>
          <p className="text-sm text-gray-500 mt-1">Profile approval tracking and application status.</p>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6 text-center">
          {profile.status === 'PENDING' ? (
            <>
              <Hourglass className="w-16 h-16 text-amber-500 mx-auto animate-pulse" />
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-gray-800">Application Pending Approval</h3>
                <p className="text-sm text-gray-500 max-w-md mx-auto leading-relaxed font-medium">
                  Thank you for applying to EstatePro CRM. Your profile is currently under review by our administration team. You will receive access to property management and lead assignments once approved.
                </p>
              </div>
              <div className="pt-4 border-t border-gray-100 max-w-sm mx-auto grid grid-cols-2 text-xs font-semibold text-gray-500 text-left gap-4">
                <div>
                  <p className="text-gray-400">Specialty</p>
                  <p className="text-gray-700 mt-0.5">{profile.specialization}</p>
                </div>
                <div>
                  <p className="text-gray-400">Experience</p>
                  <p className="text-gray-700 mt-0.5">{profile.experienceYears} Years</p>
                </div>
              </div>
            </>
          ) : (
            <>
              <ShieldAlert className="w-16 h-16 text-red-500 mx-auto" />
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-gray-800">Application Rejected</h3>
                <p className="text-sm text-gray-500 max-w-md mx-auto leading-relaxed font-medium">
                  Unfortunately, your agent profile application was rejected by the platform administrators. Please review your credentials or contact support at support@estateprocrm.dev.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
