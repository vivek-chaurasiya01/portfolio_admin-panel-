import React, { useEffect, useState } from 'react';
import {
  Download,
  Filter,
  RotateCcw,
  BarChart3,
  Eye,
  TrendingUp,
  FileSpreadsheet,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { api } from '../api/client';
import StatCard from '../components/StatCard';
import HighchartBox from '../components/HighchartBox';

function downloadCsv(filename, headers, rows) {
  const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [activeTab, setActiveTab] = useState('demos');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadReports = async (params = {}) => {
    setLoading(true);
    try {
      const res = await api.dashboard.getReports(params);
      setReport(res.data);
    } catch (err) {
      toast.error(err.message || 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleApplyFilter = (e) => {
    e.preventDefault();
    loadReports({ startDate, endDate });
  };

  const handleReset = () => {
    setStartDate('');
    setEndDate('');
    loadReports({});
  };

  const metrics = report?.metrics || {};
  const charts = report?.charts || {};
  const records = report?.records || {};

  const moduleBarOptions = {
    chart: { type: 'column' },
    xAxis: {
      categories: (charts.moduleDistribution || []).map((m) => m.name),
    },
    yAxis: {
      min: 0,
      allowDecimals: false,
      title: { text: 'Records Count' },
      gridLineColor: '#f1f5f9',
    },
    legend: { enabled: false },
    plotOptions: {
      column: {
        borderRadius: 5,
        colorByPoint: true,
      },
    },
    series: [
      {
        name: 'Records',
        data: (charts.moduleDistribution || []).map((m) => m.y),
      },
    ],
  };

  const statusComparisonOptions = {
    chart: { type: 'pie' },
    plotOptions: {
      pie: {
        innerSize: '52%',
        dataLabels: {
          enabled: true,
          format: '<b>{point.name}</b>: {point.percentage:.1f}%',
          style: { fontSize: '11px', fontWeight: '600', color: '#334155' },
        },
      },
    },
    series: [
      {
        name: 'Count',
        data:
          (charts.contactsByStatus?.length || 0) + (charts.demosByStatus?.length || 0) > 0
            ? [
                ...(charts.demosByStatus || []).map((d) => ({
                  name: `Demo (${d.name})`,
                  y: d.y,
                })),
                ...(charts.contactsByStatus || []).map((c) => ({
                  name: `Contact (${c.name})`,
                  y: c.y,
                })),
              ]
            : [{ name: 'No Data', y: 1, color: '#cbd5e1' }],
      },
    ],
  };

  const blogCategoryPieOptions = {
    chart: { type: 'bar' },
    xAxis: {
      categories: (charts.blogsByCategory || []).map((b) => b.name),
    },
    yAxis: {
      min: 0,
      allowDecimals: false,
      title: { text: 'Blogs' },
      gridLineColor: '#f1f5f9',
    },
    legend: { enabled: false },
    plotOptions: { bar: { borderRadius: 5 } },
    series: [
      {
        name: 'Blogs',
        color: '#0284c7',
        data: (charts.blogsByCategory || []).map((b) => b.y),
      },
    ],
  };

  const handleExportCsv = () => {
    if (!report) return;
    if (activeTab === 'demos') {
      downloadCsv(
        'demos-report.csv',
        ['Name', 'Email', 'Phone', 'Message', 'Status', 'Email Sent', 'Created At'],
        (records.demos || []).map((d) => [
          d.name,
          d.email,
          d.phone,
          d.message,
          d.status,
          d.emailNotificationSent ? 'Yes' : 'No',
          d.createdAt,
        ])
      );
    } else if (activeTab === 'contacts') {
      downloadCsv(
        'contacts-report.csv',
        ['Name', 'Email', 'Phone', 'Subject', 'Message', 'Status', 'Created At'],
        (records.contacts || []).map((c) => [
          c.name,
          c.email,
          c.phone,
          c.subject,
          c.message,
          c.status,
          c.createdAt,
        ])
      );
    } else if (activeTab === 'blogs') {
      downloadCsv(
        'blogs-report.csv',
        ['Title', 'Slug', 'Category', 'Status', 'Views', 'Read Time', 'Created At'],
        (records.blogs || []).map((b) => [
          b.title,
          b.slug,
          b.category,
          b.status,
          b.views,
          b.readTime,
          b.createdAt,
        ])
      );
    } else if (activeTab === 'services') {
      downloadCsv(
        'services-report.csv',
        ['Service No', 'Title', 'Description', 'Features', 'Image', 'Created At'],
        (records.services || []).map((s) => [
          s.serviceNumber,
          s.title,
          s.description,
          (s.features || []).join('; '),
          s.image,
          s.createdAt,
        ])
      );
    } else {
      downloadCsv(
        'projects-report.csv',
        ['Title', 'Category', 'Tag', 'Tech Stack', 'Live Demo', 'GitHub', 'Created At'],
        (records.projects || []).map((p) => [
          p.title,
          p.category,
          p.tag,
          (p.techStack || []).join('; '),
          p.liveDemo,
          p.github,
          p.createdAt,
        ])
      );
    }
    toast.success(`Exported ${activeTab} CSV report!`);
  };

  const activeRows = records[activeTab] || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Analytics &amp; Detailed Reports
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Filter records by date range, inspect Highcharts visualizations, and export CSV reports.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={!report}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[5px] bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm cursor-pointer disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          <span>Export {activeTab.toUpperCase()} CSV</span>
        </button>
      </div>

      {/* Date Range Filter Bar */}
      <form
        onSubmit={handleApplyFilter}
        className="bg-white rounded-[5px] border border-slate-200/90 p-4 flex flex-wrap items-end gap-3"
      >
        <div>
          <label className="block text-[11px] font-code font-bold uppercase text-slate-500 mb-1">
            Start Date
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-3 py-2 rounded-[5px] border border-slate-200 text-sm focus:border-emerald-600 outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-code font-bold uppercase text-slate-500 mb-1">
            End Date
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-3 py-2 rounded-[5px] border border-slate-200 text-sm focus:border-emerald-600 outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-[5px] bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold cursor-pointer"
        >
          <Filter className="w-4 h-4" />
          <span>Apply Filter</span>
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-[5px] border border-slate-200 bg-slate-50 hover:bg-white text-slate-700 text-sm font-bold cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset</span>
        </button>
      </form>

      {/* Report KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Contacts in Period"
          value={metrics.contactsCount ?? 0}
          icon={FileSpreadsheet}
          accent="violet"
        />
        <StatCard
          label="Demos in Period"
          value={metrics.demosCount ?? 0}
          subtext={`${metrics.demoConversionRate ?? 0}% confirmed/completed`}
          icon={TrendingUp}
          accent="sky"
        />
        <StatCard
          label="Blogs in Period"
          value={metrics.blogsCount ?? 0}
          subtext={`${metrics.totalBlogViews ?? 0} total blog views`}
          icon={Eye}
          accent="emerald"
        />
        <StatCard
          label="Services / Projects"
          value={`${metrics.servicesCount ?? 0} / ${metrics.projectsCount ?? 0}`}
          icon={BarChart3}
          accent="amber"
        />
      </div>

      {/* Highcharts Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <HighchartBox
          title="Module Volume Comparison"
          subtitle="Records count across modules"
          options={moduleBarOptions}
          height={280}
        />
        <HighchartBox
          title="Lead Status Share"
          subtitle="Demo & Contact workflow distribution"
          options={statusComparisonOptions}
          height={280}
        />
        <HighchartBox
          title="Blogs per Category"
          subtitle="Topic breakdown in selected range"
          options={blogCategoryPieOptions}
          height={280}
        />
      </div>

      {/* Detailed Tabular Report */}
      <div className="bg-white rounded-[5px] border border-slate-200/90 overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'demos', label: `Demos (${records.demos?.length || 0})` },
              { id: 'contacts', label: `Contacts (${records.contacts?.length || 0})` },
              { id: 'blogs', label: `Blogs (${records.blogs?.length || 0})` },
              { id: 'services', label: `Services (${records.services?.length || 0})` },
              { id: 'projects', label: `Projects (${records.projects?.length || 0})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-[5px] text-xs font-bold border cursor-pointer transition-colors ${
                  activeTab === tab.id
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-emerald-400'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Generating report...</div>
        ) : activeRows.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No {activeTab} records found in this date range.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-code uppercase text-slate-500">
                  <th className="py-3 px-5">Title / Name</th>
                  <th className="py-3 px-4">Details</th>
                  <th className="py-3 px-4">Status / Category</th>
                  <th className="py-3 px-5 text-right">Created Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {activeRows.map((row) => (
                  <tr key={row._id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-5 font-bold text-slate-900">
                      {row.title || row.name}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      {row.slug
                        ? `/blog/${row.slug} (${row.views || 0} views)`
                        : row.email
                        ? `${row.email}${row.phone ? ` • ${row.phone}` : ''}`
                        : row.techStack
                        ? `${row.category} • ${(row.techStack || []).join(', ')}`
                        : row.description?.slice(0, 80)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-[5px] text-[11px] font-code font-bold uppercase bg-slate-100 text-slate-700">
                        {row.status || row.category || `Service ${row.serviceNumber || ''}`}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right text-xs font-code text-slate-500">
                      {new Date(row.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
