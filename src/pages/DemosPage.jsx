import React, { useEffect, useState } from 'react';
import {
  Trash2,
  MailCheck,
  MailWarning,
  Plus,
  X,
  Phone,
  Mail,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { api } from '../api/client';

const STATUS_OPTIONS = ['pending', 'confirmed', 'completed', 'cancelled'];

const statusBadgeClasses = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  confirmed: 'bg-sky-50 text-sky-800 border-sky-200',
  completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  cancelled: 'bg-rose-50 text-rose-800 border-rose-200',
};

export default function DemosPage() {
  const [demos, setDemos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const loadDemos = async () => {
    setLoading(true);
    try {
      const res = await api.demos.list(filter);
      setDemos(res.data || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load demo bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDemos();
  }, [filter]);

  const handleStatusChange = async (id, nextStatus) => {
    try {
      await api.demos.updateStatus(id, nextStatus);
      toast.success(`Status updated to ${nextStatus}`);
      setDemos((prev) => prev.map((d) => (d._id === id ? { ...d, status: nextStatus } : d)));
    } catch (err) {
      toast.error(err.message || 'Status update failed');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete demo booking from "${name}"?`)) return;
    try {
      await api.demos.remove(id);
      toast.success('Demo booking deleted');
      setDemos((prev) => prev.filter((d) => d._id !== id));
    } catch (err) {
      toast.error(err.message || 'Delete failed');
    }
  };

  const handleCreateDemo = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      toast.error('Name, Email, and Phone are required!');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.demos.create(form);
      toast.success(res.message || 'Demo booked!');
      setModalOpen(false);
      setForm({ name: '', email: '', phone: '', message: '' });
      await loadDemos();
    } catch (err) {
      toast.error(err.message || 'Failed to book demo');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Book Demo Requests</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage demo leads and check automatic email notification status.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[5px] bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Demo Booking</span>
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {['all', ...STATUS_OPTIONS].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`px-3.5 py-1.5 rounded-[5px] text-xs font-bold capitalize border cursor-pointer transition-colors ${
              filter === st
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-400'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Responsive Table / Cards */}
      <div className="bg-white rounded-[5px] border border-slate-200/90 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading demo bookings...</div>
        ) : demos.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No demo bookings found for this filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-code uppercase text-slate-500">
                  <th className="py-3.5 px-5">Client</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Message</th>
                  <th className="py-3.5 px-4">Email Alert</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {demos.map((demo) => (
                  <tr key={demo._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-5">
                      <div className="font-bold text-slate-900">{demo.name}</div>
                      <div className="text-[11px] font-code text-slate-400">
                        {new Date(demo.createdAt).toLocaleString()}
                      </div>
                    </td>
                    <td className="py-4 px-4 space-y-1 text-xs">
                      <div className="flex items-center gap-1.5 text-slate-700">
                        <Mail className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{demo.email}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-700">
                        <Phone className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{demo.phone}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-600 max-w-xs">
                      <p className="line-clamp-2">{demo.message || '—'}</p>
                    </td>
                    <td className="py-4 px-4">
                      {demo.emailNotificationSent ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[5px] text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <MailCheck className="w-3.5 h-3.5" />
                          Sent
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[5px] text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                          <MailWarning className="w-3.5 h-3.5" />
                          Pending SMTP
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <select
                        value={demo.status}
                        onChange={(e) => handleStatusChange(demo._id, e.target.value)}
                        className={`px-2.5 py-1 rounded-[5px] border text-xs font-bold capitalize cursor-pointer outline-none ${
                          statusBadgeClasses[demo.status] || statusBadgeClasses.pending
                        }`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(demo._id, demo.name)}
                        className="p-2 rounded-[5px] border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-300 cursor-pointer"
                        title="Delete Booking"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Demo Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white rounded-[5px] max-w-md w-full p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">Book New Demo</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-[5px] text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateDemo} className="space-y-3.5">
              <div>
                <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Client full name"
                  className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="client@example.com"
                  className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1">
                  Phone *
                </label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1">
                  Message
                </label>
                <textarea
                  rows={3}
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  placeholder="Demo details..."
                  className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-[5px] border border-slate-300 text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-[5px] bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Booking...' : 'Book Demo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
