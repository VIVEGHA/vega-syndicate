import { useEffect, useState } from 'react';
import { Eye, EyeOff, Star, Trash2 } from 'lucide-react';
import api from '../../lib/api';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadReviews() {
    setLoading(true);
    try {
      const res = await api.get('/reviews', { params: { includePending: 'true' } });
      setReviews(res.data.reviews || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReviews();
  }, []);

  async function toggleApproval(rev) {
    await api.patch(
      `/reviews/${rev._id}/approval`,
      { isApproved: !rev.isApproved },
      { useAdminAuth: true }
    );
    await loadReviews();
  }

  async function removeReview(id) {
    if (!window.confirm('Delete this customer review?')) return;
    await api.delete(`/reviews/${id}`, { useAdminAuth: true });
    await loadReviews();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Customer Reviews Moderation</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Manage reviews submitted on the public Reviews page.
        </p>
      </div>

      {loading ? (
        <div className="h-48 bg-blue-100/50 rounded-2xl animate-pulse" />
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="bg-white rounded-2xl border border-blue-100 p-5 shadow-xs flex flex-wrap items-start justify-between gap-4"
            >
              <div className="space-y-1 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">{rev.customerName}</span>
                  <span className="text-xs text-slate-500">{rev.city}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      rev.isApproved
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {rev.isApproved ? 'Published' : 'Hidden'}
                  </span>
                </div>
                <div className="text-xs font-semibold text-brand-700">{rev.productName}</div>
                <div className="flex items-center gap-0.5 py-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`w-4 h-4 ${
                        n <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-slate-700">{rev.comment}</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleApproval(rev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 text-brand-700 hover:bg-brand-50 text-xs font-bold cursor-pointer"
                >
                  {rev.isApproved ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" /> Hide
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" /> Publish
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => removeReview(rev._id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
