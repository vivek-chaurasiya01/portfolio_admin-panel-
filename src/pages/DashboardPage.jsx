import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Layers,
  CalendarCheck,
  Mail,
  Eye,
  RefreshCw,
  ArrowRight,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { api } from '../api/client';
import StatCard from '../components/StatCard';
import HighchartBox from '../components/HighchartBox';

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSummary = async () => {
    setLoading(true);
    try {
      const res = await api.dashboard.getSummary();
      setSummary(res.data);
    } catch (err) {
      toast.error(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, []);

  if (loading && !summary) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 rounded-[5px] bg-white border border-slate-200 p-5" />
        ))}
      </div>
    );
  }

  const totals = summary?.totals || {};
  const charts = summary?.charts || {};
  const recent = summary?.recent || {};

  const trendChartOptions = {
    chart: { type: 'areaspline' },
    xAxis: {
      categories: charts.monthlyTrend?.categories || [],
      gridLineWidth: 0,
    },
    yAxis: {
      title: { text: 'Count' },
      allowDecimals: false,
      gridLineColor: '#f1f5f9',
    },
    plotOptions: {
      areaspline: {
        fillOpacity: 0.14,
        marker: { radius: 4 },
      },
    },
    series: charts.monthlyTrend?.series || [],
  };

  const demoStatusOptions = {
    chart: { type: 'pie' },
    plotOptions: {
      pie: {
        innerSize: '58%',
        dataLabels: {
          enabled: true,
          format: '<b>{point.name}</b>: {point.y}',
          style: { fontSize: '11px', fontWeight: '600', color: '#334155' },
        },
      },
    },
    series: [
      {
        name: 'Demos',
        data:
          charts.demosByStatus?.length > 0
            ? charts.demosByStatus
            : [{ name: 'No Demos Yet', y: 1, color: '#cbd5e1' }],
      },
    ],
  };

  const topBlogsOptions = {
    chart: { type: 'column' },
    xAxis: {
      categories: (charts.topBlogs || []).map((b) =>
        b.title.length > 20 ? `${b.title.slice(0, 20)}...` : b.title
      ),
      crosshair: true,
    },
    yAxis: {
      min: 0,
      allowDecimals: false,
      title: { text: 'Views' },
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
        name: 'Views',
        data: (charts.topBlogs || []).map((b) => b.views),
      },
    ],
  };

  const blogCategoryOptions = {
    chart: { type: 'bar' },
    xAxis: {
      categories: (charts.blogsByCategory || []).map((c) => c.name),
    },
    yAxis: {
      min: 0,
      allowDecimals: false,
      title: { text: 'Posts' },
      gridLineColor: '#f1f5f9',
    },
    legend: { enabled: false },
    plotOptions: {
      bar: { borderRadius: 5 },
    },
    series: [
      {
        name: 'Blogs',
        color: '#059669',
        data: (charts.blogsByCategory || []).map((c) => c.y),
      },
    ],
  };

  return (
    <div className="space-y-4">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Portfolio Command Center
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Live stats from MongoDB database (`vivek`) powered by Highcharts.
          </p>
        </div>

        <button
          type="button"
          onClick={loadSummary}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-[5px] bg-white border border-slate-200 hover:border-emerald-400 text-xs sm:text-sm font-bold text-slate-700 hover:text-emerald-700 transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Blogs"
          value={totals.totalBlogs ?? 0}
          subtext={`${totals.publishedBlogs ?? 0} published • ${totals.totalBlogViews ?? 0} views`}
          icon={FileText}
          accent="emerald"
        />
        <StatCard
          label="Book Demos"
          value={totals.totalDemos ?? 0}
          subtext={`${totals.pendingDemos ?? 0} pending • ${totals.confirmedDemos ?? 0} confirmed`}
          icon={CalendarCheck}
          accent="sky"
        />
        <StatCard
          label="Contact Inquiries"
          value={totals.totalContacts ?? 0}
          subtext={`${totals.newContacts ?? 0} unread new messages`}
          icon={Mail}
          accent="violet"
        />
        <StatCard
          label="Services & Projects"
          value={`${totals.totalServices ?? 0} / ${totals.totalProjects ?? 0}`}
          subtext="Services offered & featured projects"
          icon={Layers}
          accent="amber"
        />
      </div>

      {/* Primary Highcharts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8">
          <HighchartBox
            title="6-Month Activity Trend"
            subtitle="Monthly comparison of Contacts, Demo Bookings, and Blogs"
            options={trendChartOptions}
            height={320}
          />
        </div>
        <div className="lg:col-span-4">
          <HighchartBox
            title="Demo Status Breakdown"
            subtitle="Distribution of Book Demo requests"
            options={demoStatusOptions}
            height={320}
          />
        </div>
      </div>

      {/* Secondary Highcharts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <HighchartBox
          title="Top Performing Blogs (Views)"
          subtitle="Most read posts via slug URLs"
          options={topBlogsOptions}
          height={280}
          rightSlot={
            <Link
              to="/blogs"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
            >
              <span>Manage Blogs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          }
        />
        <HighchartBox
          title="Blogs by Category"
          subtitle="Content distribution across categories"
          options={blogCategoryOptions}
          height={280}
          rightSlot={
            <Link
              to="/reports"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
            >
              <span>Full Reports</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          }
        />
      </div>

      {/* Recent Activity Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Demos */}
        <div className="bg-white rounded-[5px] border border-slate-200/90 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900">Recent Book Demo Requests</h3>
            <Link to="/demos" className="text-xs font-bold text-emerald-700 hover:underline">
              View All
            </Link>
          </div>
          {recent.demos?.length ? (
            <div className="space-y-3">
              {recent.demos.map((demo) => (
                <div
                  key={demo._id}
                  className="p-3 rounded-[5px] bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">{demo.name}</div>
                    <div className="text-xs text-slate-500 truncate">
                      {demo.email} • {demo.phone}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-[5px] text-[11px] font-code font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                    {demo.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-6 text-center">No demo bookings yet.</p>
          )}
        </div>

        {/* Recent Blogs */}
        <div className="bg-white rounded-[5px] border border-slate-200/90 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900">Latest Blog Posts</h3>
            <Link to="/blogs" className="text-xs font-bold text-emerald-700 hover:underline">
              Write Blog
            </Link>
          </div>
          {recent.blogs?.length ? (
            <div className="space-y-3">
              {recent.blogs.map((blog) => (
                <div
                  key={blog._id}
                  className="p-3 rounded-[5px] bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">{blog.title}</div>
                    <div className="text-xs font-code text-slate-500 truncate">/{blog.slug}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                      <Eye className="w-3.5 h-3.5 text-emerald-600" />
                      {blog.views || 0}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[11px] font-code font-bold uppercase bg-white border border-slate-200 text-slate-700">
                      {blog.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-6 text-center">No blog posts yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
