'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Home,
  LayoutDashboard,
  Heart,
  MessageSquare,
  Calendar,
  User,
  LogOut,
  Building2,
  PlusCircle,
  Users2,
  FolderTree,
  MapPin,
  TrendingUp,
  GitBranch,
  ShieldCheck,
  UserCheck
} from 'lucide-react';

interface SidebarProps {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    avatarUrl?: string | null;
  };
}

export default function DashboardSidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) {
        router.refresh();
        router.push('/login');
      }
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // 1. Role-specific Navigation definitions
  const clientNav = [
    { name: 'Overview', href: '/dashboard/client', icon: LayoutDashboard },
    { name: 'Saved Properties', href: '/dashboard/client/saved', icon: Heart },
    { name: 'My Inquiries', href: '/dashboard/client/inquiries', icon: MessageSquare },
    { name: 'Viewing Requests', href: '/dashboard/client/appointments', icon: Calendar },
    { name: 'My Profile', href: '/dashboard/client/profile', icon: User },
  ];

  const agentNav = [
    { name: 'Overview', href: '/dashboard/agent', icon: LayoutDashboard },
    { name: 'My Properties', href: '/dashboard/agent/properties', icon: Building2 },
    { name: 'Add Property', href: '/dashboard/agent/properties/new', icon: PlusCircle },
    { name: 'Assigned Leads', href: '/dashboard/agent/leads', icon: MessageSquare },
    { name: 'Scheduled Viewings', href: '/dashboard/agent/appointments', icon: Calendar },
    { name: 'Deals Pipeline', href: '/dashboard/agent/pipeline', icon: GitBranch },
    { name: 'My Analytics', href: '/dashboard/agent/analytics', icon: TrendingUp },
    { name: 'My Profile', href: '/dashboard/agent/profile', icon: User },
  ];

  const adminNav = [
    { name: 'Overview', href: '/dashboard/admin', icon: LayoutDashboard },
    { name: 'User Management', href: '/dashboard/admin/users', icon: Users2 },
    { name: 'Agent Approvals', href: '/dashboard/admin/agents', icon: ShieldCheck },
    { name: 'All Properties', href: '/dashboard/admin/properties', icon: Building2 },
    { name: 'Inquiries/Leads', href: '/dashboard/admin/leads', icon: MessageSquare },
    { name: 'Viewing Schedules', href: '/dashboard/admin/appointments', icon: Calendar },
    { name: 'Categories', href: '/dashboard/admin/categories', icon: FolderTree },
    { name: 'Locations', href: '/dashboard/admin/locations', icon: MapPin },
    { name: 'Agency Analytics', href: '/dashboard/admin/analytics', icon: TrendingUp },
  ];

  const getNavLinks = () => {
    switch (user.role) {
      case 'ADMIN':
        return adminNav;
      case 'AGENT':
        return agentNav;
      case 'CLIENT':
      default:
        return clientNav;
    }
  };

  const navLinks = getNavLinks();
  const isActive = (href: string) => {
    if (href === '/dashboard/client' || href === '/dashboard/agent' || href === '/dashboard/admin') {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 border-r border-slate-800 flex flex-col justify-between shrink-0 h-screen sticky top-0">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-800">
        <Link href="/" className="flex items-center gap-2.5 text-indigo-400 font-bold text-lg tracking-tight">
          <div className="p-2 bg-indigo-950 rounded-lg text-indigo-400 border border-indigo-900/50">
            <Home className="w-5 h-5" />
          </div>
          <span>EstatePro<span className="text-white font-semibold">CRM</span></span>
        </Link>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto scrollbar-thin">
        <div className="px-3 mb-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          {user.role} Dashboard
        </div>
        {navLinks.map((link) => {
          const Icon = link.icon;
          const active = isActive(link.href);
          return (
            <Link
              key={link.name}
              href={link.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all relative group ${
                active
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/20'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {active && (
                <div className="absolute left-0 top-3 bottom-3 w-1 bg-white rounded-r-md" />
              )}
              <Icon className={`w-5 h-5 ${active ? 'text-white' : 'text-slate-400 group-hover:text-white transition-colors'}`} />
              <span>{link.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Profile Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center gap-3 mb-3 p-2 rounded-xl bg-slate-900/30">
          <img
            src={user.avatarUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop'}
            alt={user.name}
            className="w-9 h-9 rounded-full object-cover border border-slate-800 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-white leading-none truncate">{user.name}</p>
            <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider capitalize mt-1.5 leading-none">
              {user.role.toLowerCase()}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-slate-800 hover:bg-red-950/20 hover:text-red-400 text-slate-400 py-2.5 px-4 text-xs font-bold transition-all border border-slate-700/50 cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Sign Out Session
        </button>
      </div>
    </aside>
  );
}
