'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

interface LeadAgentAssignerProps {
  leadId: string;
  currentAgentId: string | null;
  agents: { id: string; name: string }[];
}

export default function LeadAgentAssigner({
  leadId,
  currentAgentId,
  agents,
}: LeadAgentAssignerProps) {
  const router = useRouter();
  const [assignedAgentId, setAssignedAgentId] = useState(currentAgentId || '');
  const [loading, setLoading] = useState(false);

  const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextAgentId = e.target.value;
    setLoading(true);

    try {
      const res = await fetch(`/api/admin/leads/${leadId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignedAgentId: nextAgentId || null }),
      });

      if (res.ok) {
        setAssignedAgentId(nextAgentId);
        router.refresh();
      }
    } catch (err) {
      console.error('Lead re-assignment error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative inline-block text-left">
      <select
        value={assignedAgentId}
        onChange={handleChange}
        disabled={loading}
        className="block w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-[10px] font-extrabold focus:outline-none bg-white cursor-pointer disabled:opacity-50 text-gray-700"
      >
        <option value="">Unassigned</option>
        {agents.map((agent) => (
          <option key={agent.id} value={agent.id}>{agent.name}</option>
        ))}
      </select>
      {loading && (
        <div className="absolute right-1 top-2.5">
          <Loader2 className="w-3.5 h-3.5 text-indigo-500 animate-spin" />
        </div>
      )}
    </div>
  );
}
