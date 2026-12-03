import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  Cog,
  Facebook,
  Instagram,
  LogOut,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  User,
  X
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { useAuth } from '../context/AuthContext';
import { openChannelEnquiry } from '../lib/enquiryChannels';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/offers', label: 'Offers' },
  { to: '/products', label: 'Products' },
  { to: '/about', label: 'About Us' },
  { to: '/reviews', label: 'Reviews' },
  { to: '/contact', label: 'Contact' },
  { to: '/enquiry', label: 'Enquiry' }
];

export default function PublicLayout() {
  const { settings, branches } = useSite();
  const { user, logoutUser } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Top Info Strip */}
      <div className="bg-brand-800 text-white text-xs sm:text-sm py-2 border-b border-brand-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <a
              href={`tel:${settings.phone}`}
              className="inline-flex items-center gap-1.5 hover:text-brand-200 transition"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>{settings.phone}</span>
            </a>
            <span className="hidden md:inline-flex items-center gap-1.5 text-brand-100">
              <MapPin className="w-3.5 h-3.5" />
              <span>
                {branches.length} {branches.length === 1 ? 'Branch' : 'Branches'} Across India
              </span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-brand-100">Direct Enquiry Only:</span>
            <button
              type="button"
              onClick={() => openChannelEnquiry({ settings, channel: 'whatsapp' })}
              className="inline-flex items-center gap-1 bg-white/15 hover:bg-white/25 px-2.5 py-1 rounded-full font-medium transition cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </button>
            <button
              type="button"
              onClick={() => openChannelEnquiry({ settings, channel: 'instagram' })}
              aria-label="Instagram"
              className="hover:text-brand-200 transition cursor-pointer"
            >
              <Instagram className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => openChannelEnquiry({ settings, channel: 'facebook' })}
              aria-label="Facebook"
              className="hover:text-brand-200 transition cursor-pointer"
            >
              <Facebook className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Sticky Header (Strictly NO Admin Link on Home / Public Navbar) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-blue-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-sm">
              <Cog className="w-6 h-6" />
            </div>
            <div>
              <div className="text-lg font-extrabold tracking-tight text-brand-900 leading-none">
                {settings.shopName || 'Vega Syndicate'}
              </div>
              <div className="text-[11px] font-medium text-brand-600 mt-0.5">
                Sewing Machines &amp; Spare Parts
              </div>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-600 hover:text-brand-700 hover:bg-blue-50/60'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5">
            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/account"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-blue-200 bg-brand-50 text-brand-800 text-sm font-semibold hover:bg-blue-100 transition"
                >
                  <User className="w-4 h-4" />
                  <span>{user.name.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={logoutUser}
                  title="Sign out"
                  className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-blue-200 text-brand-700 text-sm font-semibold hover:bg-brand-50 transition"
              >
                <User className="w-4 h-4" />
                Customer Login
              </Link>
            )}
            <Link
              to="/enquiry"
              className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-sm transition"
            >
              Enquire Now
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-blue-50"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-blue-100 bg-white px-4 py-3 space-y-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2.5 rounded-lg text-sm font-semibold ${
                    isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-700 hover:bg-blue-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-2 border-t border-blue-100 flex items-center gap-2">
              {user ? (
                <>
                  <Link
                    to="/account"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center py-2 rounded-lg border border-blue-200 text-brand-700 text-sm font-semibold"
                  >
                    My Enquiries ({user.name.split(' ')[0]})
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logoutUser();
                      setMobileOpen(false);
                    }}
                    className="px-3 py-2 rounded-lg bg-red-50 text-red-600 text-sm font-semibold"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg border border-blue-200 text-brand-700 text-sm font-semibold"
                >
                  Customer Login
                </Link>
              )}
              <Link
                to="/enquiry"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2 rounded-lg bg-brand-600 text-white text-sm font-semibold"
              >
                Enquire Now
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer (Also strictly NO Admin link) */}
      <footer className="bg-brand-900 text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-lg bg-brand-600 flex items-center justify-center">
                <Cog className="w-5 h-5" />
              </div>
              <span className="text-lg font-extrabold">{settings.shopName || 'Vega Syndicate'}</span>
            </div>
            <p className="text-sm text-blue-100/90 leading-relaxed">
              Specialist suppliers of industrial &amp; domestic sewing machines, servo motors, and
              OEM spare parts. Connect directly for dealer pricing and technician support.
            </p>
            <div className="flex items-center gap-2.5 mt-4">
              <button
                type="button"
                onClick={() => openChannelEnquiry({ settings, channel: 'whatsapp' })}
                className="px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
              </button>
              <button
                type="button"
                onClick={() => openChannelEnquiry({ settings, channel: 'instagram' })}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition cursor-pointer"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => openChannelEnquiry({ settings, channel: 'facebook' })}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition cursor-pointer"
                aria-label="Facebook"
              >
                <Facebook className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-blue-200 mb-3">
              Quick Navigation
            </h3>
            <ul className="space-y-2 text-sm text-blue-100">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="hover:text-white transition">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/login" className="hover:text-white transition">
                  Customer Login
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-blue-200 mb-3">
              Direct Contact
            </h3>
            <div className="space-y-2.5 text-sm text-blue-100">
              <p>Phone: {settings.phone}</p>
              <p>WhatsApp: +{String(settings.whatsappNumber || '').replace(/\D/g, '')}</p>
              <p>Email: {settings.email}</p>
              <p className="text-xs text-blue-200/80 pt-1">
                * All quotes &amp; availability confirmed directly via WhatsApp, Instagram, Facebook,
                or our Enquiry Desk.
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-blue-200 mb-3">
              Our Branches ({branches.length})
            </h3>
            <div className="space-y-3 text-sm text-blue-100">
              {branches.slice(0, 3).map((b) => (
                <div key={b._id} className="border-l-2 border-brand-500 pl-3">
                  <div className="font-semibold text-white">{b.name}</div>
                  <div className="text-xs text-blue-200">
                    {b.addressLine}, {b.city} - {b.pincode}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-blue-200">
          &copy; {new Date().getFullYear()} {settings.shopName || 'Vega Syndicate'}. All rights
          reserved.
        </div>
      </footer>
    </div>
  );
}
