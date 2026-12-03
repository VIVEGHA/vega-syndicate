import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ClipboardList, Plus } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function UserAccountPage() {
  const { user, loading } = useAuth();
  const [enquiries, setEnquiries] = useState([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!user) return;
    api
      .get('/enquiries/my')
      .then((res) => setEnquiries(res.data.enquiries || []))
      .finally(() => setFetching(false));
  }, [user]);

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
            Customer Dashboard
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Welcome, {user.name}</h1>
          <p className="text-sm text-slate-600">{user.email}</p>
        </div>
        <Link
          to="/enquiry"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold"
        >
          <Plus className="w-4 h-4" />
          New Enquiry
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-blue-100 p-6 shadow-xs">
        <div className="flex items-center gap-2 text-lg font-extrabold text-slate-900 mb-4">
          <ClipboardList className="w-5 h-5 text-brand-600" />
          My Submitted Enquiries ({enquiries.length})
        </div>

        {fetching ? (
          <div className="h-32 bg-blue-50 rounded-xl animate-pulse" />
        ) : enquiries.length === 0 ? (
          <div className="text-center py-10 text-slate-600 text-sm">
            You haven&apos;t submitted any enquiries yet.{' '}
            <Link to="/products" className="text-brand-700 font-bold hover:underline">
              Browse products
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {enquiries.map((enq) => (
              <div
                key={enq._id}
                className="p-4 rounded-xl border border-blue-100 bg-brand-50/30 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-slate-900">{enq.productName}</div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    Channel: <span className="uppercase font-semibold">{enq.channel}</span> &bull;{' '}
                    {new Date(enq.createdAt).toLocaleDateString('en-IN')}
                  </div>
                  {enq.message && <p className="text-sm text-slate-700 mt-1.5">{enq.message}</p>}
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                    enq.status === 'resolved'
                      ? 'bg-emerald-100 text-emerald-800'
                      : enq.status === 'contacted'
                      ? 'bg-blue-100 text-brand-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {enq.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
