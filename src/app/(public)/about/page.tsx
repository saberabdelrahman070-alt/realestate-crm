import React from 'react';
import { Home, CheckCircle2, Shield, Heart, HelpCircle, UserCheck } from 'lucide-react';

export default function AboutPage() {
  const stats = [
    { value: '2.4K+', label: 'Happy Families Housed' },
    { value: '180+', label: 'Certified Elite Agents' },
    { value: '4.8M+', label: 'EGP Saved in Negotiations' },
    { value: '12+', label: 'Cities & Neighborhoods' },
  ];

  const values = [
    {
      icon: Shield,
      title: 'Complete Security',
      desc: 'All listings are checked manually and must have certified license documents uploaded before public release.',
    },
    {
      icon: UserCheck,
      title: 'Expert Brokers',
      desc: 'Our agent directory only registers brokers with a minimum of 2 years of active real estate experience.',
    },
    {
      icon: Heart,
      title: 'Customer-Centric Care',
      desc: 'Dedicated client dashboard lets you view saved listings, follow-up timelines, and secure direct message support.',
    },
  ];

  return (
    <div className="space-y-20 py-12 pb-24">
      {/* Hero Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-4xl space-y-6">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight">
          Redefining Real Estate Sales & <span className="text-indigo-600">Broker CRM Management</span>
        </h1>
        <p className="text-base sm:text-lg text-gray-500 font-medium leading-relaxed max-w-3xl mx-auto">
          EstatePro CRM was built as an enterprise-grade platform combining verified, high-end property listings with automated customer relationship tooling. We empower active agents to close deals faster and clients to schedule viewings seamlessly.
        </p>
      </section>

      {/* Stats Counter */}
      <section className="bg-indigo-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((s, idx) => (
              <div key={idx} className="space-y-2">
                <p className="text-3xl sm:text-4xl lg:text-5xl font-black">{s.value}</p>
                <p className="text-xs sm:text-sm text-indigo-100 font-semibold">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Our Pillars of Excellence</h2>
          <p className="text-sm text-gray-400 font-medium mt-2">
            The foundation backing why thousands of users list and acquire properties through our system.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {values.map((val, idx) => {
            const Icon = val.icon;
            return (
              <div
                key={idx}
                className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xs space-y-4 hover:shadow-md transition-shadow"
              >
                <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600 shrink-0 inline-block">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-gray-900 text-lg">{val.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed font-medium">
                  {val.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 bg-indigo-50/30 rounded-3xl border border-indigo-100/10 p-10 flex flex-col md:flex-row gap-12 items-center">
        <div className="max-w-md space-y-6">
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">How the Platform Works</h2>
          <p className="text-sm text-gray-500 leading-relaxed font-medium">
            We bridge the gap between properties, agents, and buyers through three custom-designed workflows.
          </p>
          <ul className="space-y-4 text-xs font-semibold text-gray-600">
            <li className="flex gap-2.5 items-center">
              <CheckCircle2 className="w-5 h-5 text-indigo-600" /> Clients save listings, submit inquiries & request physical tours.
            </li>
            <li className="flex gap-2.5 items-center">
              <CheckCircle2 className="w-5 h-5 text-indigo-600" /> Agents manage assigned inquiries & schedule follow-up notes.
            </li>
            <li className="flex gap-2.5 items-center">
              <CheckCircle2 className="w-5 h-5 text-indigo-600" /> Admins approve listings, verify brokers, and review analytics.
            </li>
          </ul>
        </div>

        <div className="flex-grow grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs text-center space-y-2">
            <div className="text-3xl font-extrabold text-indigo-100">01</div>
            <h4 className="font-bold text-gray-800 text-sm">Register Account</h4>
            <p className="text-xs text-gray-400 leading-relaxed">Create a free client profile or submit an agent verification application.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs text-center space-y-2">
            <div className="text-3xl font-extrabold text-indigo-100">02</div>
            <h4 className="font-bold text-gray-800 text-sm">Book Viewing</h4>
            <p className="text-xs text-gray-400 leading-relaxed">Search filtered listings and pick a preferred calendar slot instantly.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs text-center space-y-2">
            <div className="text-3xl font-extrabold text-indigo-100">03</div>
            <h4 className="font-bold text-gray-800 text-sm">Negotiate Deals</h4>
            <p className="text-xs text-gray-400 leading-relaxed">Exchange offer letters with your auto-assigned licensed broker.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs text-center space-y-2">
            <div className="text-3xl font-extrabold text-indigo-100">04</div>
            <h4 className="font-bold text-gray-800 text-sm">Close Deal</h4>
            <p className="text-xs text-gray-400 leading-relaxed">Close sales/rentals. Auto-generate deal logs and commission values.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
