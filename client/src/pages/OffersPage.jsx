import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Percent, Sparkles } from 'lucide-react';
import api from '../lib/api';
import { useSite } from '../context/SiteContext';
import { openChannelEnquiry } from '../lib/enquiryChannels';
import ProductCard from '../components/ProductCard';

export default function OffersPage() {
  const { settings } = useSite();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/products', { params: { offersOnly: 'true', sort: 'discount_desc' } })
      .then((res) => {
        if (active) setProducts(res.data.products || []);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="rounded-3xl bg-gradient-to-r from-brand-800 to-brand-600 text-white p-8 sm:p-10 mb-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-lg">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> Exclusive Showroom Deals
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold">
            Special Offers on Sewing Machines &amp; Spare Parts
          </h1>
          <p className="text-blue-100 text-sm sm:text-base">
            Lock in discounted dealer rates updated directly by Vega Syndicate. Click WhatsApp,
            Instagram, Facebook, or submit an enquiry to reserve your offer price.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => openChannelEnquiry({ settings, channel: 'whatsapp' })}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-brand-800 hover:bg-blue-50 font-bold text-sm transition cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            Claim Offer via WhatsApp
          </button>
          <Link
            to="/enquiry"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-900/40 hover:bg-brand-900/60 border border-white/25 text-white font-bold text-sm transition"
          >
            Bulk Order Enquiry
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-96 rounded-2xl bg-blue-50 animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 bg-brand-50/50 rounded-2xl border border-blue-100">
          <Percent className="w-10 h-10 text-brand-600 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-900">No Active Offers Right Now</h2>
          <p className="text-sm text-slate-600 mt-1">
            Browse our full product catalog or contact us directly for custom workshop quotes.
          </p>
          <Link
            to="/products"
            className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-bold"
          >
            View All Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
