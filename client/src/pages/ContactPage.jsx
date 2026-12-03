import { Link } from 'react-router-dom';
import {
  Clock,
  ExternalLink,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { openChannelEnquiry } from '../lib/enquiryChannels';

export default function ContactPage() {
  const { settings, branches } = useSite();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-10 max-w-2xl">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
          Direct Channels &amp; Locations
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">
          Contact {settings.shopName || 'Vega Syndicate'}
        </h1>
        <p className="text-sm text-slate-600 mt-2">
          Reach us instantly on WhatsApp, Instagram, Facebook, or phone, or visit any of our
          showroom branches listed below.
        </p>
      </div>

      {/* Contact Channels Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-14">
        <a
          href={`tel:${settings.phone}`}
          className="bg-white rounded-2xl border border-blue-100 p-6 shadow-xs hover:border-brand-400 hover:shadow-md transition"
        >
          <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center mb-4">
            <Phone className="w-5 h-5" />
          </div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Shop Phone</div>
          <div className="text-base font-extrabold text-slate-900 mt-1">{settings.phone}</div>
          <div className="text-xs text-brand-600 font-semibold mt-2">Tap to call directly</div>
        </a>

        <button
          type="button"
          onClick={() => openChannelEnquiry({ settings, channel: 'whatsapp' })}
          className="text-left bg-brand-600 text-white rounded-2xl p-6 shadow-md hover:bg-brand-700 transition cursor-pointer"
        >
          <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center mb-4">
            <MessageCircle className="w-5 h-5" />
          </div>
          <div className="text-xs font-bold uppercase tracking-wider text-blue-100">WhatsApp</div>
          <div className="text-base font-extrabold mt-1">
            +{String(settings.whatsappNumber || '').replace(/\D/g, '')}
          </div>
          <div className="text-xs text-blue-100 font-semibold mt-2">
            Start instant WhatsApp chat &rarr;
          </div>
        </button>

        <button
          type="button"
          onClick={() => openChannelEnquiry({ settings, channel: 'instagram' })}
          className="text-left bg-white rounded-2xl border border-blue-100 p-6 shadow-xs hover:border-brand-400 hover:shadow-md transition cursor-pointer"
        >
          <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center mb-4">
            <Instagram className="w-5 h-5" />
          </div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Instagram</div>
          <div className="text-base font-extrabold text-slate-900 mt-1 truncate">
            {settings.instagramUrl?.replace(/^https?:\/\/(www\.)?/, '')}
          </div>
          <div className="text-xs text-brand-600 font-semibold mt-2 inline-flex items-center gap-1">
            Message on Instagram <ExternalLink className="w-3 h-3" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => openChannelEnquiry({ settings, channel: 'facebook' })}
          className="text-left bg-white rounded-2xl border border-blue-100 p-6 shadow-xs hover:border-brand-400 hover:shadow-md transition cursor-pointer"
        >
          <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center mb-4">
            <Facebook className="w-5 h-5" />
          </div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Facebook</div>
          <div className="text-base font-extrabold text-slate-900 mt-1 truncate">
            {settings.facebookUrl?.replace(/^https?:\/\/(www\.)?/, '')}
          </div>
          <div className="text-xs text-brand-600 font-semibold mt-2 inline-flex items-center gap-1">
            Connect on Facebook <ExternalLink className="w-3 h-3" />
          </div>
        </button>
      </div>

      {/* Email & Enquiry Desk Banner */}
      <div className="bg-brand-50 border border-blue-100 rounded-2xl p-6 mb-12 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white text-brand-700 flex items-center justify-center border border-blue-100">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase text-brand-700">Official Enquiry Email</div>
            <div className="font-bold text-slate-900">{settings.email}</div>
          </div>
        </div>
        <Link
          to="/enquiry"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold transition"
        >
          <Send className="w-4 h-4" />
          Open Enquiry Form
        </Link>
      </div>

      {/* All Branch Locations */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 mb-6">
          Showroom &amp; Branch Locations ({branches.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {branches.map((branch) => (
            <div
              key={branch._id}
              className="bg-white rounded-2xl border border-blue-100 p-6 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700">
                    <MapPin className="w-4 h-4" />
                    {branch.city}, {branch.state}
                  </span>
                  {branch.isHeadquarters && (
                    <span className="px-2.5 py-0.5 rounded-full bg-brand-600 text-white text-xs font-bold">
                      Main Branch
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">{branch.name}</h3>
                <p className="text-sm text-slate-600 mt-2">
                  {branch.addressLine}
                  {branch.landmark ? ` (${branch.landmark})` : ''}
                </p>
                <p className="text-sm font-semibold text-slate-800 mt-0.5">
                  {branch.city}, {branch.state} - {branch.pincode}
                </p>

                <div className="mt-4 pt-4 border-t border-blue-50 space-y-2 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-brand-600" />
                    <span>{branch.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-brand-600" />
                    <span>{branch.timings}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {branch.mapUrl && (
                  <a
                    href={branch.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-xl border border-blue-200 text-brand-700 hover:bg-brand-50 text-xs font-bold inline-flex items-center gap-1.5 transition"
                  >
                    View Location Map <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <Link
                  to={`/enquiry?branchId=${branch._id}`}
                  className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition"
                >
                  Enquire for This Branch
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
