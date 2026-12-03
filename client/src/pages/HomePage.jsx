import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Building2,
  Clock,
  Facebook,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  Tag,
  Wrench
} from 'lucide-react';
import api from '../lib/api';
import { useSite } from '../context/SiteContext';
import { openChannelEnquiry } from '../lib/enquiryChannels';
import ProductCard from '../components/ProductCard';

export default function HomePage() {
  const { settings, branches } = useSite();
  const [featured, setFeatured] = useState([]);
  const [offers, setOffers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewSummary, setReviewSummary] = useState({ averageRating: 4.8, totalReviews: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [featRes, offerRes, revRes] = await Promise.all([
          api.get('/products', { params: { featured: 'true' } }),
          api.get('/products', { params: { offersOnly: 'true', sort: 'discount_desc' } }),
          api.get('/reviews')
        ]);
        if (!active) return;
        setFeatured((featRes.data.products || []).slice(0, 4));
        setOffers((offerRes.data.products || []).slice(0, 3));
        setReviews((revRes.data.reviews || []).slice(0, 3));
        if (revRes.data.summary) setReviewSummary(revRes.data.summary);
      } catch {
        // Ignore transient startup errors
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-600 text-white">
        <div className="absolute inset-0 opacity-15 blueprint-grid" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-22 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-bold uppercase tracking-wider text-blue-100">
              <ShieldCheck className="w-4 h-4 text-blue-200" />
              Direct Dealer Enquiry &amp; Genuine Parts
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Precision Sewing Machines &amp; Spare Parts at{' '}
              <span className="text-blue-200">{settings.shopName || 'Vega Syndicate'}</span>
            </h1>
            <p className="text-base sm:text-lg text-blue-100 max-w-2xl leading-relaxed">
              {settings.tagline}. Browse industrial lockstitch machines, overlock units, servo
              motors, and OEM spare parts — enquire instantly via WhatsApp, Instagram, Facebook, or
              our Enquiry Desk.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-brand-800 hover:bg-blue-50 font-bold text-sm shadow-lg transition"
              >
                Explore Products
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => openChannelEnquiry({ settings, channel: 'whatsapp' })}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brand-500 hover:bg-brand-400 text-white font-bold text-sm border border-white/25 shadow-lg transition cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                Enquire on WhatsApp
              </button>
              <Link
                to="/offers"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/20 transition"
              >
                <Tag className="w-4 h-4" />
                View Active Offers
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-3 text-sm text-blue-100">
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-blue-200" />
                <span>Technician Guidance</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-blue-200" />
                <span>OEM Spare Parts</span>
              </div>
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-200" />
                <span>{branches.length} Active Showrooms</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 shadow-2xl space-y-5">
              <div className="bg-white rounded-2xl p-4">
                <img
                  src="/images/products/industrial-lockstitch.svg"
                  alt="Vega Syndicate Industrial Sewing Machine"
                  className="w-full h-48 object-contain"
                />
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <button
                  type="button"
                  onClick={() => openChannelEnquiry({ settings, channel: 'whatsapp' })}
                  className="bg-white text-brand-800 hover:bg-blue-50 rounded-xl p-3 font-bold text-xs flex flex-col items-center gap-1.5 transition cursor-pointer"
                >
                  <MessageCircle className="w-5 h-5 text-brand-600" />
                  WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => openChannelEnquiry({ settings, channel: 'instagram' })}
                  className="bg-white text-brand-800 hover:bg-blue-50 rounded-xl p-3 font-bold text-xs flex flex-col items-center gap-1.5 transition cursor-pointer"
                >
                  <Instagram className="w-5 h-5 text-brand-600" />
                  Instagram
                </button>
                <button
                  type="button"
                  onClick={() => openChannelEnquiry({ settings, channel: 'facebook' })}
                  className="bg-white text-brand-800 hover:bg-blue-50 rounded-xl p-3 font-bold text-xs flex flex-col items-center gap-1.5 transition cursor-pointer"
                >
                  <Facebook className="w-5 h-5 text-brand-600" />
                  Facebook
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Machines & Spare Parts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Showroom Highlights
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Featured Machines &amp; Equipment
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:text-brand-800"
          >
            Browse All Products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-96 rounded-2xl bg-blue-50 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Offers Preview Band */}
      {offers.length > 0 && (
        <section className="bg-brand-50/70 border-y border-blue-100 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-700">
                  <Tag className="w-3.5 h-3.5" /> Seasonal Dealer Discounts
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                  Latest Offers on Machines &amp; Spare Parts
                </h2>
              </div>
              <Link
                to="/offers"
                className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold transition inline-flex items-center gap-1.5"
              >
                All Offers <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {offers.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Dynamic Branch Locations & Expansion Addresses (Managed by Admin) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Showrooms &amp; Service Centers
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Our Branches &amp; Locations
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Visit any Vega Syndicate branch for live machine demos and genuine spare parts pickup.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:text-brand-800"
          >
            Contact Details &amp; Map <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {branches.map((branch) => (
            <div
              key={branch._id}
              className="bg-white rounded-2xl border border-blue-100 p-6 shadow-xs hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  {branch.isHeadquarters && (
                    <span className="px-2.5 py-1 rounded-full bg-brand-600 text-white text-[11px] font-bold">
                      Headquarters
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-slate-900">{branch.name}</h3>
                <p className="text-sm text-slate-600 mt-2">
                  {branch.addressLine}
                  {branch.landmark ? `, ${branch.landmark}` : ''}
                </p>
                <p className="text-sm font-semibold text-brand-800 mt-0.5">
                  {branch.city}, {branch.state} - {branch.pincode}
                </p>
                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-brand-600" />
                    <span>{branch.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-brand-600" />
                    <span>{branch.timings}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-blue-50 flex items-center gap-2">
                {branch.mapUrl && (
                  <a
                    href={branch.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 text-center py-2 rounded-xl border border-blue-200 text-brand-700 hover:bg-brand-50 text-xs font-bold transition"
                  >
                    Open Map
                  </a>
                )}
                <Link
                  to={`/enquiry?branchId=${branch._id}`}
                  className="flex-1 text-center py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition"
                >
                  Enquire Here
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Customer Reviews Highlight */}
      <section className="bg-brand-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 text-blue-200 text-xs font-bold uppercase tracking-wider">
                <Star className="w-4 h-4 fill-blue-200" />
                {reviewSummary.averageRating || 5.0} / 5 Average Rating ({reviewSummary.totalReviews}{' '}
                Reviews)
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
                Trusted by Garment Units &amp; Tailors
              </h2>
            </div>
            <Link
              to="/reviews"
              className="px-5 py-2.5 rounded-xl bg-white text-brand-900 hover:bg-blue-50 text-sm font-bold transition"
            >
              Read &amp; Add Reviews
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev) => (
              <div
                key={rev._id}
                className="bg-white/10 border border-white/15 rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 mb-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < rev.rating ? 'fill-amber-300 text-amber-300' : 'text-white/30'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-blue-50 leading-relaxed">"{rev.comment}"</p>
                </div>
                <div className="mt-4 pt-3 border-t border-white/10">
                  <div className="font-bold text-sm">{rev.customerName}</div>
                  <div className="text-xs text-blue-200">
                    {rev.city ? `${rev.city} • ` : ''}
                    {rev.productName}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
