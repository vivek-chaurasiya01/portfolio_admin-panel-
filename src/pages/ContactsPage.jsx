import React, { useEffect, useState } from 'react';
import { Trash2, Mail, Phone, Search } from 'lucide-react';
import { toast } from 'react-toastify';
import { api } from '../api/client';

const STATUS_OPTIONS = ['new', 'read', 'replied'];

const statusClasses = {
  new: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  read: 'bg-sky-50 text-sky-800 border-sky-200',
  replied: 'bg-violet-50 text-violet-800 border-violet-200',
};

export default function ContactsPage() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const loadContacts = async () => {
    setLoading(true);
    try {
      const res = await api.contacts.list(statusFilter);
      setContacts(res.data || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load contacts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContacts();
  }, [statusFilter]);

  const handleStatusChange = async (id, status) => {
    try {
      await api.contacts.updateStatus(id, status);
      toast.success(`Marked as ${status}`);
      setContacts((prev) => prev.map((c) => (c._id === id ? { ...c, status } : c)));
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete message from "${name}"?`)) return;
    try {
      await api.contacts.remove(id);
      toast.success('Contact message deleted');
      setContacts((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      toast.error(err.message || 'Delete failed');
    }
  };

  const filtered = contacts.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.name?.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q) ||
      c.subject?.toLowerCase().includes(q) ||
      c.message?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Contact Inquiries</h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Review messages from your portfolio Contact section and track reply status.
        </p>
      </div>

      <div className="bg-white rounded-[5px] border border-slate-200/90 p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by name, email, or subject..."
            className="w-full pl-10 pr-4 py-2 rounded-[5px] border border-slate-200 text-sm focus:border-emerald-600 outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['all', ...STATUS_OPTIONS].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-[5px] text-xs font-bold capitalize border cursor-pointer transition-colors ${
                statusFilter === st
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-emerald-400'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-[5px] border border-slate-200 p-8 text-center text-sm text-slate-500">
          Loading contact messages...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-[5px] border border-slate-200 p-10 text-center text-sm text-slate-500">
          No contact inquiries found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-[5px] border border-slate-200/90 p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-slate-900 truncate">{item.name}</h3>
                    <div className="text-[11px] font-code text-slate-400">
                      {new Date(item.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <select
                    value={item.status}
                    onChange={(e) => handleStatusChange(item._id, e.target.value)}
                    className={`px-2.5 py-1 rounded-[5px] border text-xs font-bold capitalize cursor-pointer outline-none shrink-0 ${
                      statusClasses[item.status] || statusClasses.new
                    }`}
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {item.subject && (
                  <div className="inline-block px-2.5 py-1 rounded-[5px] bg-slate-100 text-xs font-semibold text-slate-700">
                    Subject: {item.subject}
                  </div>
                )}

                <p className="text-sm text-slate-600 leading-relaxed">{item.message}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                  <a
                    href={`mailto:${item.email}`}
                    className="inline-flex items-center gap-1.5 hover:text-emerald-700"
                  >
                    <Mail className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{item.email}</span>
                  </a>
                  {item.phone && (
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{item.phone}</span>
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(item._id, item.name)}
                  className="p-2 rounded-[5px] border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-300 cursor-pointer"
                  title="Delete Inquiry"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
