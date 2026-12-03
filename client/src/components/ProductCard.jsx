import { Link } from 'react-router-dom';
import { Facebook, Instagram, MessageCircle, Send, Tag } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { resolveMediaUrl } from '../lib/api';
import { formatINR, openChannelEnquiry } from '../lib/enquiryChannels';

export default function ProductCard({ product }) {
  const { settings } = useSite();
  const hasDiscount = Number(product.discount) > 0;
  const finalPrice = product.finalPrice ?? Math.round(product.price * (1 - (product.discount || 0) / 100));

  return (
    <div className="group bg-white rounded-2xl border border-blue-100 shadow-xs hover:shadow-lg hover:border-brand-300 transition-all duration-200 flex flex-col overflow-hidden">
      <div className="relative bg-brand-50/70 p-4 h-52 flex items-center justify-center overflow-hidden">
        <img
          src={resolveMediaUrl(product.imageUrl)}
          alt={product.name}
          className="max-h-44 w-full object-contain group-hover:scale-105 transition-transform duration-300"
        />
        {hasDiscount && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-600 text-white text-xs font-bold shadow-sm">
            <Tag className="w-3 h-3" />
            {product.discount}% OFF
          </span>
        )}
        <span
          className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-bold ${
            product.inStock
              ? 'bg-white text-brand-700 border border-blue-200'
              : 'bg-slate-100 text-slate-600 border border-slate-200'
          }`}
        >
          {product.inStock ? 'Available' : 'On Order'}
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="text-[11px] font-bold uppercase tracking-wider text-brand-600 mb-1">
          {product.category}
        </div>
        <h3 className="text-base font-bold text-slate-900 line-clamp-2 leading-snug">
          {product.name}
        </h3>
        {product.sku && (
          <div className="text-xs text-slate-400 mt-0.5">SKU: {product.sku}</div>
        )}
        <p className="text-sm text-slate-600 mt-2 line-clamp-2 flex-1">{product.description}</p>

        <div className="mt-4 pt-3 border-t border-blue-50 flex items-baseline gap-2.5">
          <span className="text-xl font-extrabold text-brand-800">{formatINR(finalPrice)}</span>
          {hasDiscount && (
            <span className="text-sm text-slate-400 line-through">{formatINR(product.price)}</span>
          )}
        </div>

        {/* Enquiry Actions Only (No Cart / No Checkout) */}
        <div className="mt-4 space-y-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openChannelEnquiry({ settings, product, channel: 'whatsapp' })}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp Enquiry
            </button>
            <button
              type="button"
              onClick={() => openChannelEnquiry({ settings, product, channel: 'instagram' })}
              title="Enquire on Instagram"
              className="p-2.5 rounded-xl border border-blue-200 text-brand-700 hover:bg-brand-50 transition cursor-pointer"
            >
              <Instagram className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => openChannelEnquiry({ settings, product, channel: 'facebook' })}
              title="Enquire on Facebook"
              className="p-2.5 rounded-xl border border-blue-200 text-brand-700 hover:bg-brand-50 transition cursor-pointer"
            >
              <Facebook className="w-4 h-4" />
            </button>
          </div>
          <Link
            to={`/enquiry?productId=${product._id}`}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-brand-50 hover:bg-blue-100 text-brand-800 text-xs font-bold transition"
          >
            <Send className="w-3.5 h-3.5" />
            Submit Enquiry Form
          </Link>
        </div>
      </div>
    </div>
  );
}
