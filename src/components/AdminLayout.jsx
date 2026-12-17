import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Layers,
  FolderGit2,
  CalendarCheck,
  Mail,
  MessageSquareQuote,
  BarChart3,
  Menu,
  X,
  LogOut,
  ExternalLink,
  User,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { resolveAssetUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/blogs', label: 'Blogs', icon: FileText },
  { to: '/services', label: 'Services', icon: Layers },
  { to: '/projects', label: 'Projects', icon: FolderGit2 },
  { to: '/demos', label: 'Book Demos', icon: CalendarCheck },
  { to: '/contacts', label: 'Contacts', icon: Mail },
  { to: '/reviews', label: 'Client Reviews', icon: MessageSquareQuote },
  { to: '/reports', label: 'Reports & Charts', icon: BarChart3 },
  { to: '/profile', label: 'Profile', icon: User },
];

const routeTitles = {
  '/': { title: 'Dashboard Overview', subtitle: 'Real-time portfolio analytics & graphs' },
  '/blogs': { title: 'Blog Management', subtitle: 'Write, edit & publish SEO slug blogs' },
  '/services': { title: 'Specialized Services', subtitle: 'Manage services & upload images' },
  '/projects': { title: 'Featured Projects', subtitle: 'Manage portfolio projects, tech stack & links' },
  '/demos': { title: 'Book Demo Requests', subtitle: 'Track demo leads & email alert status' },
  '/contacts': { title: 'Contact Inquiries', subtitle: 'Review and respond to portfolio messages' },
  '/reviews': { title: 'Client & Team Reviews', subtitle: 'Approve client or employee reviews for live display' },
  '/reports': { title: 'Reports & Analytics', subtitle: 'Date-filtered reports & CSV exports' },
  '/profile': { title: 'Admin Profile', subtitle: 'Manage your account details & password' },
};

function SidebarContent({ collapsed = false, onClose, onLogout }) {
  return (
    <div className="flex flex-col h-full justify-between p-2.5 sm:p-3">
      <div>
        {/* Brand Logo (matches main website logo) */}
        <div
          className={`flex items-center pb-3 mb-4 border-b border-slate-100 ${
            collapsed ? 'justify-center' : 'justify-between px-1'
          }`}
        >
          <Link to="/" className="flex items-center justify-center gap-2.5 min-w-0">
            {collapsed ? (
              <img
                src="/icon.png?v=3"
                alt="Vivek Chaurasiya Admin"
                title="Vivek Chaurasiya Admin"
                className="w-10 h-10 object-contain select-none"
              />
            ) : (
              <>
                <img
                  src="/logo.png?v=3"
                  alt="Vivek Chaurasiya"
                  className="h-10 w-auto object-contain select-none shrink-0"
                />
                <div className="leading-tight min-w-0">
                  <div className="text-sm font-extrabold text-slate-900 truncate">
                    Vivek <span className="text-emerald-600">Chaurasiya</span>
                  </div>
                  <div className="text-[10px] font-code font-semibold uppercase tracking-wider text-slate-400">
                    Admin Panel
                  </div>
                </div>
              </>
            )}
          </Link>

          {!collapsed && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-[5px] text-slate-500 hover:bg-slate-100 cursor-pointer"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={collapsed ? item.label : undefined}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center rounded-[5px] text-sm font-semibold transition-all ${
                    collapsed ? 'justify-center p-3' : 'gap-3 px-3.5 py-2.5'
                  } ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20'
                      : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Actions: View Portfolio + Red Logout Button */}
      <div className="pt-4 mt-6 border-t border-slate-100 space-y-2">
        <a
          href="http://localhost:3000"
          target="_blank"
          rel="noreferrer"
          title={collapsed ? 'View Live Portfolio' : undefined}
          className={`w-full inline-flex items-center justify-center rounded-[5px] border border-slate-200 bg-white hover:border-emerald-400 text-xs font-bold text-slate-700 hover:text-emerald-700 transition-colors ${
            collapsed ? 'p-3' : 'gap-2 px-3 py-2.5'
          }`}
        >
          <ExternalLink className="w-4 h-4 shrink-0" />
          {!collapsed && <span>View Live Portfolio</span>}
        </a>

        <button
          type="button"
          onClick={onLogout}
          title={collapsed ? 'Logout' : undefined}
          className={`w-full inline-flex items-center justify-center rounded-[5px] bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer ${
            collapsed ? 'p-3' : 'gap-2 px-3 py-2.5'
          }`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { admin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleToggleSidebar = () => {
    if (window.innerWidth < 1024) {
      setMobileMenuOpen((prev) => !prev);
    } else {
      setSidebarCollapsed((prev) => !prev);
    }
  };

  const handleLogout = () => {
    logout();
    toast.info('Logged out successfully');
    navigate('/login', { replace: true });
  };

  const currentMeta = routeTitles[location.pathname] || routeTitles['/'];
  const avatarUrl = admin?.avatar ? resolveAssetUrl(admin.avatar) : '';

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Collapsible Sidebar (Full <-> Icon-only) */}
      <aside
        className={`hidden lg:block shrink-0 bg-white border-r border-slate-200/90 sticky top-0 h-screen overflow-y-auto transition-all duration-200 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        <SidebarContent collapsed={sidebarCollapsed} onLogout={handleLogout} />
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-72 max-w-[85vw] bg-white h-full overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarContent
              collapsed={false}
              onClose={() => setMobileMenuOpen(false)}
              onLogout={handleLogout}
            />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-3 sm:px-4 lg:px-5 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {/* 3-line Hamburger Toggle (collapses desktop sidebar to icons OR toggles mobile drawer) */}
            <button
              type="button"
              onClick={handleToggleSidebar}
              className="p-2 rounded-[5px] border border-slate-200 bg-slate-50 text-slate-700 hover:text-emerald-700 hover:border-emerald-300 cursor-pointer shrink-0 transition-colors"
              aria-label="Toggle Sidebar"
              title="Toggle Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {currentMeta.title}
              </h1>
              <p className="text-xs text-slate-500 truncate hidden sm:block">
                {currentMeta.subtitle}
              </p>
            </div>
          </div>

          {/* Right Corner Profile Name Button -> Navigates to /profile */}
          <Link
            to="/profile"
            className="inline-flex items-center gap-2.5 pl-2 pr-3.5 py-1.5 rounded-[5px] bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 transition-colors shrink-0"
            title="View & Edit Profile"
          >
            <div className="w-8 h-8 rounded-[5px] bg-emerald-600 text-white overflow-hidden flex items-center justify-center text-xs font-extrabold shrink-0">
              {avatarUrl ? (
                <img src={avatarUrl} alt={admin?.name} className="w-full h-full object-cover" />
              ) : (
                (admin?.name?.[0] || 'A').toUpperCase()
              )}
            </div>
            <div className="text-left leading-tight hidden sm:block">
              <div className="text-xs font-bold text-slate-900 max-w-[140px] truncate">
                {admin?.name || 'Admin'}
              </div>
              <div className="text-[10px] font-code text-emerald-700">
                {admin?.role || 'Admin'}
              </div>
            </div>
          </Link>
        </header>

        {/* Page Outlet */}
        <main className="flex-1 p-3 sm:p-4 lg:p-5 w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
