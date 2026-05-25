'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, HelpCircle, CheckCircle } from 'lucide-react';

export default function ContactPage() {
  const [success, setSuccess] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;

    // Simulate form submission
    setSuccess(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Contact Our Offices</h1>
        <p className="text-base text-gray-500 font-medium">
          Have a question about a property, listing terms, or agent accounts? Our support team is here 24/7.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left Column: Direct Contacts */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-8">
            <h3 className="font-extrabold text-gray-900 text-lg border-b border-gray-100 pb-3 mb-2">Direct Contact</h3>

            <div className="flex gap-4 items-start">
              <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600 shrink-0">
                <MapPin className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-gray-800 text-sm">Headquarters</h4>
                <p className="text-xs text-gray-500 leading-relaxed font-medium">
                  Fifth Settlement, Golden Square, Block 12B, New Cairo, Egypt
                </p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600 shrink-0">
                <Phone className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-gray-800 text-sm">Phone Hotlines</h4>
                <p className="text-xs text-gray-500 font-medium">+20 100 000 0001 (Sales)</p>
                <p className="text-xs text-gray-500 font-medium">+20 100 000 0002 (Rentals)</p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600 shrink-0">
                <Mail className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-gray-800 text-sm">Support Inbox</h4>
                <p className="text-xs text-gray-500 font-medium hover:text-indigo-600 transition-colors">
                  <a href="mailto:support@estateprocrm.dev">support@estateprocrm.dev</a>
                </p>
                <p className="text-xs text-gray-500 font-medium hover:text-indigo-600 transition-colors">
                  <a href="mailto:info@estateprocrm.dev">info@estateprocrm.dev</a>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Contact form */}
        <div className="lg:col-span-2">
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
            <h3 className="font-extrabold text-gray-900 text-lg flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-indigo-500" /> Send a Quick Message
            </h3>

            {success ? (
              <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-2xl text-emerald-800 text-center space-y-3 animate-fadeIn">
                <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto" />
                <h3 className="font-bold text-base">Message Sent Successfully!</h3>
                <p className="text-xs text-emerald-700 leading-relaxed max-w-sm mx-auto">
                  Thank you for reaching out. A client support representative will review your message and reply via email within 12 hours.
                </p>
                <button
                  onClick={() => setSuccess(false)}
                  className="mt-2 text-xs font-bold text-indigo-600 hover:text-indigo-500"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">Your Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jane Doe"
                      className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="jane@example.com"
                      className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">Message / Inquiry</label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can our agency assist you?"
                    className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full flex justify-center items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-xl text-sm shadow-md shadow-indigo-100 hover:shadow-indigo-200 transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Submit Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
