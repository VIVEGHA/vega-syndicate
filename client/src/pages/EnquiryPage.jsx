import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Facebook,
  Instagram,
  MessageCircle,
  Send
} from 'lucide-react';
import api, { resolveMediaUrl } from '../lib/api';
import { useSite } from '../context/SiteContext';
import { useAuth } from '../context/AuthContext';
import { formatINR, openChannelEnquiry } from '../lib/enquiryChannels';

export default function EnquiryPage() {
  const [searchParams] = useSearchParams();
  const initialProductId = searchParams.get('productId') || '';
  const initialBranchId = searchParams.get('branchId') || '';

  const { settings, branches } = useSite();
  const { user } = useAuth();

  const [products, setProducts] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [productId, setProductId] = useState(initialProductId);
  const [branchId, setBranchId] = useState(initialBranchId);
  const [channel, setChannel] = useState('whatsapp');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submittedEnquiry, setSubmittedEnquiry] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    api.get('/products').then((res) => setProducts(res.data.products || []));
  }, []);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name || '');
      setPhone((prev) => prev || user.phone || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  const selectedProduct = useMemo(
    () => products.find((p) => p._id === productId) || null,
    [products, productId]
  );

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await api.post('/enquiries', {
        customerName,
        phone,
        email,
        productId: productId || null,
        branchId: branchId || null,
        channel,
        message
      });
      setSubmittedEnquiry(res.data.enquiry);
      setMessage('');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit enquiry');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-10 max-w-2xl">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
          Customer Enquiry Desk
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">
          Contact for Product Enquiry
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Vega Syndicate handles enquiries directly without online checkout. Submit your details
          below or connect straight away on WhatsApp, Instagram, or Facebook.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-blue-100 p-6 sm:p-8 shadow-sm">
          {submittedEnquiry ? (
            <div className="space-y-4 py-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900">Enquiry Received!</h2>
              <p className="text-sm text-slate-600">
                Thank you, <strong>{submittedEnquiry.customerName}</strong>. Your enquiry for{' '}
                <strong>{submittedEnquiry.productName}</strong> has been logged with Vega Syndicate.
                Our specialist will reach out to <strong>{submittedEnquiry.phone}</strong> shortly.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    openChannelEnquiry({
                      settings,
                      product: selectedProduct,
                      channel: 'whatsapp'
                    })
                  }
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  Continue on WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => setSubmittedEnquiry(null)}
                  className="px-5 py-2.5 rounded-xl border border-blue-200 text-brand-700 text-sm font-bold cursor-pointer"
                >
                  Send Another Enquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Full Name / Shop Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-blue-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-blue-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-blue-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Preferred Reply Channel
                  </label>
                  <select
                    value={channel}
                    onChange={(e) => setChannel(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-blue-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="whatsapp">WhatsApp</option>
                    <option value="web">Phone Call / Web</option>
                    <option value="instagram">Instagram</option>
                    <option value="facebook">Facebook</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Select Machine or Spare Part
                  </label>
                  <select
                    value={productId}
                    onChange={(e) => setProductId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-blue-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="">General Enquiry / Multiple Items</option>
                    {products.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name} ({formatINR(p.finalPrice ?? p.price)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Preferred Branch
                  </label>
                  <select
                    value={branchId}
                    onChange={(e) => setBranchId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-blue-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="">Any Nearest Branch</option>
                    {branches.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.name} ({b.city})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Enquiry Message / Quantity / Fabric Requirement
                </label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Mention quantity needed, fabric type, or spare part model..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-blue-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Sending Enquiry...' : 'Submit Enquiry'}
              </button>
            </form>
          )}
        </div>

        {/* Right: Quick Social Enquiry & Selected Product Card */}
        <div className="lg:col-span-5 space-y-5">
          {selectedProduct && (
            <div className="bg-brand-50 border border-blue-200 rounded-2xl p-5 flex items-center gap-4">
              <img
                src={resolveMediaUrl(selectedProduct.imageUrl)}
                alt={selectedProduct.name}
                className="w-20 h-20 object-contain bg-white rounded-xl p-2 border border-blue-100"
              />
              <div>
                <div className="text-[11px] font-bold uppercase text-brand-700">
                  Selected Item
                </div>
                <div className="font-bold text-slate-900 text-sm">{selectedProduct.name}</div>
                <div className="text-brand-800 font-extrabold mt-1">
                  {formatINR(selectedProduct.finalPrice ?? selectedProduct.price)}
                </div>
              </div>
            </div>
          )}

          <div className="bg-brand-900 text-white rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-extrabold">Instant Social Enquiry</h2>
            <p className="text-sm text-blue-100">
              Prefer messaging directly? Start a conversation with our team on your favorite app:
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() =>
                  openChannelEnquiry({
                    settings,
                    product: selectedProduct,
                    channel: 'whatsapp',
                    customMessage: message
                  })
                }
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 font-bold text-sm transition cursor-pointer"
              >
                <span className="inline-flex items-center gap-2.5">
                  <MessageCircle className="w-5 h-5" />
                  Enquire via WhatsApp
                </span>
                <span>&rarr;</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  openChannelEnquiry({
                    settings,
                    product: selectedProduct,
                    channel: 'instagram'
                  })
                }
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 font-bold text-sm transition cursor-pointer"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Instagram className="w-5 h-5" />
                  Enquire via Instagram
                </span>
                <span>&rarr;</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  openChannelEnquiry({
                    settings,
                    product: selectedProduct,
                    channel: 'facebook'
                  })
                }
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 font-bold text-sm transition cursor-pointer"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Facebook className="w-5 h-5" />
                  Enquire via Facebook
                </span>
                <span>&rarr;</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
