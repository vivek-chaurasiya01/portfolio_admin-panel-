import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Search,
  Star,
  Trash2,
  Users,
  Briefcase,
  XCircle,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { api } from '../api/client';

const STATUS_TABS = ['all', 'pending', 'approved', 'rejected'];

const statusBadgeClasses = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  rejected: 'bg-rose-50 text-rose-800 border-rose-200',
};

export default function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [counts, setCounts] = useState({ all: 0, pending: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const loadReviews = async () => {
    setLoading(true);
    try {
      const res = await api.reviews.listAdmin(statusFilter);
      setReviews(res.data || []);
      if (res.counts) setCounts(res.counts);
    } catch (err) {
      toast.error(err.message || 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, [statusFilter]);

  const handleStatusUpdate = async (id, nextStatus) => {
    try {
      await api.reviews.updateStatus(id, nextStatus);
      toast.success(
        nextStatus === 'approved'
          ? 'Review approved — now live on website!'
          : `Review marked as ${nextStatus}`
      );
      await loadReviews();
    } catch (err) {
      toast.error(err.message || 'Failed to update review status');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete review from "${name}"?`)) return;
    try {
      await api.reviews.remove(id);
      toast.success('Review deleted');
      await loadReviews();
    } catch (err) {
      toast.error(err.message || 'Delete failed');
    }
  };

  const filtered = reviews.filter((r) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      r.name?.toLowerCase().includes(q) ||
      r.company?.toLowerCase().includes(q) ||
      r.role?.toLowerCase().includes(q) ||
      r.projectName?.toLowerCase().includes(q) ||
      r.message?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Client &amp; Employee Reviews
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Approve pending client or team reviews to display them live on the portfolio website.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-code font-bold">
          <span className="px-3 py-1.5 rounded-[5px] bg-amber-50 text-amber-800 border border-amber-200">
            Pending: {counts.pending}
          </span>
          <span className="px-3 py-1.5 rounded-[5px] bg-emerald-50 text-emerald-800 border border-emerald-200">
            Approved: {counts.approved}
          </span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-[5px] border border-slate-200/90 p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, company, project, or text..."
            className="w-full pl-10 pr-4 py-2 rounded-[5px] border border-slate-200 text-sm focus:border-emerald-600 outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {STATUS_TABS.map((st) => (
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
              {st} ({counts[st] ?? 0})
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-[5px] border border-slate-200 p-8 text-center text-sm text-slate-500">
          Loading reviews...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-[5px] border border-slate-200 p-10 text-center text-sm text-slate-500">
          No reviews found in this filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-[5px] border border-slate-200/90 p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{item.name}</h3>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[5px] text-[10px] font-code font-bold border ${
                          item.reviewerType === 'Employee'
                            ? 'bg-sky-50 text-sky-800 border-sky-200'
                            : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        }`}
                      >
                        {item.reviewerType === 'Employee' ? (
                          <Users className="w-3 h-3" />
                        ) : (
                          <Briefcase className="w-3 h-3" />
                        )}
                        {item.reviewerType}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {item.role}
                      {item.company ? ` • ${item.company}` : ''}
                      {item.projectName ? ` (${item.projectName})` : ''}
                    </p>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-[5px] text-[11px] font-code font-bold capitalize border ${
                      statusBadgeClasses[item.status] || statusBadgeClasses.pending
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`w-3.5 h-3.5 ${
                        idx < (item.rating || 5)
                          ? 'fill-amber-400 text-amber-500'
                          : 'text-slate-200'
                      }`}
                    />
                  ))}
                  <span className="text-xs font-code text-slate-500 ml-1">
                    {item.rating || 5}/5
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 border border-slate-100 rounded-[5px] p-3">
                  &ldquo;{item.message}&rdquo;
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {item.status !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(item._id, 'approved')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[5px] bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                  )}
                  {item.status !== 'pending' && (
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(item._id, 'pending')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[5px] bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold cursor-pointer"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>Pending</span>
                    </button>
                  )}
                  {item.status !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(item._id, 'rejected')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[5px] bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(item._id, item.name)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[5px] border border-slate-200 text-xs font-bold text-slate-600 hover:text-rose-600 hover:border-rose-200 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
