import { useEffect, useState } from 'react';
import { CheckCircle2, MessageSquarePlus, Star } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function ReviewsPage() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [products, setProducts] = useState([]);
  const [summary, setSummary] = useState({
    totalReviews: 0,
    averageRating: 0,
    distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  });
  const [loading, setLoading] = useState(true);

  const [customerName, setCustomerName] = useState('');
  const [city, setCity] = useState('');
  const [productId, setProductId] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (user?.name && !customerName) {
      setCustomerName(user.name);
    }
  }, [user, customerName]);

  async function loadReviews() {
    try {
      const [revRes, prodRes] = await Promise.all([api.get('/reviews'), api.get('/products')]);
      setReviews(revRes.data.reviews || []);
      if (revRes.data.summary) setSummary(revRes.data.summary);
      setProducts(prodRes.data.products || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReviews();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      await api.post('/reviews', {
        customerName,
        city,
        productId: productId || null,
        rating,
        comment
      });
      setComment('');
      setProductId('');
      setRating(5);
      setSuccessMsg('Thank you! Your review has been published.');
      await loadReviews();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Could not submit review');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-10">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
          Customer Feedback
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">
          Customer Reviews &amp; Ratings
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Read verified feedback from tailors and apparel units, or share your experience with Vega
          Syndicate.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left: Rating Summary + Add Review Form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-brand-800 text-white rounded-2xl p-6 shadow-md">
            <div className="flex items-center gap-4">
              <div className="text-5xl font-extrabold">{summary.averageRating || '0.0'}</div>
              <div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`w-5 h-5 ${
                        n <= Math.round(summary.averageRating)
                          ? 'fill-amber-300 text-amber-300'
                          : 'text-white/30'
                      }`}
                    />
                  ))}
                </div>
                <div className="text-sm text-blue-100 mt-1">
                  Based on {summary.totalReviews} customer reviews
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = summary.distribution?.[star] || 0;
                const pct = summary.totalReviews ? Math.round((count / summary.totalReviews) * 100) : 0;
                return (
                  <div key={star} className="flex items-center gap-3 text-xs">
                    <span className="w-10 font-semibold">{star} ★</span>
                    <div className="flex-1 h-2 bg-white/15 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-300 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="w-8 text-right text-blue-100">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Add Review Form */}
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl border border-blue-100 p-6 shadow-sm space-y-4"
          >
            <div className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <MessageSquarePlus className="w-5 h-5 text-brand-600" />
              Add Your Review
            </div>

            {successMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {successMsg}
              </div>
            )}
            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Your Name *</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Karthik Garments"
                className="w-full px-3.5 py-2.5 rounded-xl border border-blue-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Tiruppur"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-blue-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Product (Optional)
                </label>
                <select
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-blue-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="">General Shop Experience</option>
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Your Rating *</label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 cursor-pointer"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`w-7 h-7 transition ${
                        star <= rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300 hover:text-amber-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Your Review *</label>
              <textarea
                required
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with our sewing machines, spare parts, or service..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-blue-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-bold text-sm transition cursor-pointer"
            >
              {submitting ? 'Submitting Review...' : 'Publish Review'}
            </button>
          </form>
        </div>

        {/* Right: Reviews Feed */}
        <div className="lg:col-span-7 space-y-4">
          {loading ? (
            [1, 2, 3].map((n) => <div key={n} className="h-36 rounded-2xl bg-blue-50 animate-pulse" />)
          ) : reviews.length === 0 ? (
            <div className="bg-brand-50/50 border border-blue-100 rounded-2xl p-10 text-center text-slate-600">
              No reviews yet. Be the first to review Vega Syndicate!
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev._id}
                className="bg-white rounded-2xl border border-blue-100 p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div>
                    <div className="font-bold text-slate-900">{rev.customerName}</div>
                    <div className="text-xs text-brand-700 font-medium">
                      {rev.city ? `${rev.city} • ` : ''}
                      {rev.productName}
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-4 h-4 ${
                          n <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed mt-2">{rev.comment}</p>
                <div className="text-[11px] text-slate-400 mt-3">
                  {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
