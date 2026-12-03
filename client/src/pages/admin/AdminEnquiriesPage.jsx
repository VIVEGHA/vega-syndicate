import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import api from '../../lib/api';

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [channelFilter, setChannelFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  async function loadEnquiries() {
    setLoading(true);
    try {
      const res = await api.get('/enquiries', {
        params: { status: statusFilter, channel: channelFilter },
        useAdminAuth: true
      });
      setEnquiries(res.data.enquiries || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEnquiries();
  }, [statusFilter, channelFilter]);

  async function updateStatus(id, status) {
    await api.patch(`/enquiries/${id}/status`, { status }, { useAdminAuth: true });
    setEnquiries((prev) => prev.map((e) => (e._id === id ? { ...e, status } : e)));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Customer Enquiries</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Monitor and follow up on customer enquiries across WhatsApp, Web, Instagram &amp;
            Facebook.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-white border border-blue-200 text-xs font-bold text-slate-700"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="resolved">Resolved</option>
          </select>

          <select
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-white border border-blue-200 text-xs font-bold text-slate-700"
          >
            <option value="all">All Channels</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="web">Web Form</option>
            <option value="instagram">Instagram</option>
            <option value="facebook">Facebook</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-50 text-xs uppercase text-brand-900 font-bold">
              <tr>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Product Enquired</th>
                <th className="px-5 py-3.5">Channel</th>
                <th className="px-5 py-3.5">Message</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Follow Up</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-50">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500">
                    Loading enquiries...
                  </td>
                </tr>
              ) : enquiries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500">
                    No enquiries match the selected filter.
                  </td>
                </tr>
              ) : (
                enquiries.map((enq) => {
                  const digits = String(enq.phone || '').replace(/\D/g, '');
                  return (
                    <tr key={enq._id} className="hover:bg-blue-50/30">
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-slate-900">{enq.customerName}</div>
                        <div className="text-xs text-slate-500">{enq.phone}</div>
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-brand-800">
                        {enq.productName}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="px-2.5 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold uppercase">
                          {enq.channel}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 max-w-xs truncate">
                        {enq.message || '—'}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                        {new Date(enq.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-5 py-3.5">
                        <select
                          value={enq.status}
                          onChange={(e) => updateStatus(enq._id, e.target.value)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                            enq.status === 'resolved'
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : enq.status === 'contacted'
                              ? 'bg-blue-50 border-blue-200 text-brand-800'
                              : 'bg-amber-50 border-amber-200 text-amber-800'
                          }`}
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="resolved">Resolved</option>
                        </select>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {digits.length >= 8 ? (
                          <a
                            href={`https://wa.me/${digits}?text=${encodeURIComponent(
                              `Hello ${enq.customerName}, regarding your enquiry for ${enq.productName} at Vega Syndicate...`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            Reply
                          </a>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
