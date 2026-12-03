import { useState } from 'react';
import { Link, NavLink, Navigate, Outlet } from 'react-router-dom';
import {
  BarChart3,
  Cog,
  ExternalLink,
  LogOut,
  MapPin,
  Menu,
  MessageSquareText,
  Package,
  Settings,
  Star,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const ADMIN_LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard & Analytics', icon: BarChart3 },
  { to: '/admin/products', label: 'Products & Offers', icon: Package },
  { to: '/admin/enquiries', label: 'Customer Enquiries', icon: MessageSquareText },
  { to: '/admin/branches', label: 'Branches & Locations', icon: MapPin },
  { to: '/admin/reviews', label: 'Reviews Moderation', icon: Star },
  { to: '/admin/settings', label: 'Shop Contact Settings', icon: Settings }
];

export default function AdminLayout() {
  const { admin, loading, logoutAdmin } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-50 text-brand-800 font-bold">
        Loading Admin Portal...
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-brand-900 text-white flex flex-col transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center">
              <Cog className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-sm leading-none">Vega Syndicate</div>
              <div className="text-[11px] text-blue-200 mt-0.5">Admin Console</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-blue-200 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                    isActive
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'text-blue-100 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            to="/"
            target="_blank"
            className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-blue-100 transition"
          >
            <span>Open Customer Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={logoutAdmin}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-bold text-red-200 hover:bg-red-500/20 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out ({admin.name})</span>
          </button>
        </div>
      </aside>

      {/* Main Panel */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-blue-100 px-4 sm:px-6 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-blue-50"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="text-sm font-bold text-brand-900">
            Vega Syndicate Management System
          </div>
          <div className="text-xs text-slate-500 hidden sm:block">
            Signed in as <strong className="text-brand-800">{admin.email}</strong>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
