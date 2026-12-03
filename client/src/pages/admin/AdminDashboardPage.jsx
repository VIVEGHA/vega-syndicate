import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Calendar,
  MessageCircle,
  Package,
  Percent,
  TrendingDown,
  TrendingUp
} from 'lucide-react';
import api, { resolveMediaUrl } from '../../lib/api';
import { formatINR } from '../../lib/enquiryChannels';

const MONTHS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' }
];

export default function AdminDashboardPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getUTCFullYear());
  const [month, setMonth] = useState(now.getUTCMonth() + 1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/enquiries/analytics', {
        params: { year, month },
        useAdminAuth: true
      })
      .then((res) => {
        if (active) setData(res.data);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [year, month]);

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <div className="h-28 rounded-2xl bg-blue-100/60 animate-pulse" />
        <div className="h-80 rounded-2xl bg-blue-100/60 animate-pulse" />
      </div>
    );
  }

  const summary = data?.summary || {};
  const monthlySeries = data?.monthlySeries || [];
  const maxBar = Math.max(1, ...monthlySeries.map((m) => m.total));
  const byChannel = data?.byChannel || {};
  const byStatus = data?.byStatus || {};
  const productRows = data?.productEnquiryBreakdown || [];
  const selectedMonthName = MONTHS.find((m) => m.value === month)?.label || '';

  return (
    <div className="space-y-6">
      {/* Header & Month/Year Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Enquiry &amp; Product Monitoring Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Track monthly customer enquiries, channel performance, and product-level demand.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white border border-blue-200 rounded-xl p-1.5 shadow-xs">
          <Calendar className="w-4 h-4 text-brand-700 ml-2" />
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="text-sm font-bold text-slate-800 bg-transparent px-2 py-1 focus:outline-none"
          >
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="text-sm font-bold text-brand-700 bg-brand-50 rounded-lg px-2.5 py-1 focus:outline-none"
          >
            {[now.getUTCFullYear() - 1, now.getUTCFullYear(), now.getUTCFullYear() + 1].map(
              (y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              )
            )}
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            <span>{selectedMonthName} Enquiries</span>
            <MessageCircle className="w-4 h-4 text-brand-600" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-2">
            {summary.currentMonthCount ?? 0}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs font-bold">
            {(summary.monthGrowthPct ?? 0) >= 0 ? (
              <span className="text-emerald-600 inline-flex items-center gap-0.5">
                <TrendingUp className="w-3.5 h-3.5" />+{summary.monthGrowthPct ?? 0}%
              </span>
            ) : (
              <span className="text-red-600 inline-flex items-center gap-0.5">
                <TrendingDown className="w-3.5 h-3.5" />
                {summary.monthGrowthPct}%
              </span>
            )}
            <span className="text-slate-400 font-medium">
              vs previous month ({summary.prevMonthCount ?? 0})
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            <span>Total Enquiries ({year})</span>
            <ArrowUpRight className="w-4 h-4 text-brand-600" />
          </div>
          <div className="text-3xl font-extrabold text-brand-800 mt-2">
            {summary.yearTotal ?? 0}
          </div>
          <div className="mt-2 text-xs text-slate-500">
            All-time total: <strong>{summary.totalEnquiries ?? 0}</strong> enquiries
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            <span>Catalog Products</span>
            <Package className="w-4 h-4 text-brand-600" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-2">
            {summary.totalProducts ?? 0}
          </div>
          <Link
            to="/admin/products"
            className="mt-2 inline-block text-xs font-bold text-brand-700 hover:underline"
          >
            Manage products &rarr;
          </Link>
        </div>

        <div className="bg-brand-800 text-white rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-blue-200">
            <span>Active Discount Offers</span>
            <Percent className="w-4 h-4 text-blue-200" />
          </div>
          <div className="text-3xl font-extrabold mt-2">{summary.activeOffers ?? 0}</div>
          <div className="mt-2 text-xs text-blue-100">
            Pending enquiries: <strong>{byStatus.new ?? 0}</strong> new &bull;{' '}
            <strong>{byStatus.contacted ?? 0}</strong> contacted
          </div>
        </div>
      </div>

      {/* Monthly Enquiry Calculation Chart + Channel Distribution */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-blue-100 p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Monthly Enquiry Calculation ({year})
              </h2>
              <p className="text-xs text-slate-500">
                Month-by-month enquiry count across WhatsApp, Instagram, Facebook &amp; Web Form
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold">
              {summary.yearTotal ?? 0} Enquiries in {year}
            </span>
          </div>

          <div className="h-64 flex items-end justify-between gap-2 pt-4 border-b border-blue-100 pb-2">
            {monthlySeries.map((item) => {
              const heightPct = Math.round((item.total / maxBar) * 100);
              const isSelected = item.month === month;
              return (
                <button
                  key={item.month}
                  type="button"
                  onClick={() => setMonth(item.month)}
                  className="flex-1 flex flex-col items-center gap-1.5 group cursor-pointer"
                  title={`${item.label} ${year}: ${item.total} enquiries (WA: ${item.whatsapp}, Web: ${item.web}, IG: ${item.instagram}, FB: ${item.facebook})`}
                >
                  <span className="text-[11px] font-bold text-slate-700">{item.total}</span>
                  <div className="w-full max-w-[34px] h-44 bg-brand-50 rounded-t-lg flex items-end overflow-hidden">
                    <div
                      className={`w-full rounded-t-lg transition-all duration-300 ${
                        isSelected
                          ? 'bg-brand-700'
                          : 'bg-brand-400 group-hover:bg-brand-600'
                      }`}
                      style={{ height: `${Math.max(item.total > 0 ? 8 : 0, heightPct)}%` }}
                    />
                  </div>
                  <span
                    className={`text-[11px] font-bold ${
                      isSelected ? 'text-brand-700' : 'text-slate-500'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-blue-100 p-6 shadow-xs space-y-5">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Enquiries by Channel</h2>
            <p className="text-xs text-slate-500">All-time distribution across customer touchpoints</p>
          </div>

          <div className="space-y-3.5">
            {[
              { key: 'whatsapp', label: 'WhatsApp Direct', color: 'bg-brand-600' },
              { key: 'web', label: 'Website Enquiry Form', color: 'bg-brand-800' },
              { key: 'instagram', label: 'Instagram DM', color: 'bg-blue-400' },
              { key: 'facebook', label: 'Facebook Page', color: 'bg-sky-400' }
            ].map((ch) => {
              const count = byChannel[ch.key] || 0;
              const pct = summary.totalEnquiries
                ? Math.round((count / summary.totalEnquiries) * 100)
                : 0;
              return (
                <div key={ch.key}>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-slate-700">{ch.label}</span>
                    <span className="text-brand-800">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 bg-brand-50 rounded-full overflow-hidden">
                    <div className={`h-full ${ch.color} rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-blue-50 grid grid-cols-3 gap-2 text-center">
            <div className="p-2.5 rounded-xl bg-amber-50">
              <div className="text-lg font-extrabold text-amber-800">{byStatus.new ?? 0}</div>
              <div className="text-[11px] font-bold text-amber-700">New</div>
            </div>
            <div className="p-2.5 rounded-xl bg-brand-50">
              <div className="text-lg font-extrabold text-brand-800">{byStatus.contacted ?? 0}</div>
              <div className="text-[11px] font-bold text-brand-700">Contacted</div>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-50">
              <div className="text-lg font-extrabold text-emerald-800">
                {byStatus.resolved ?? 0}
              </div>
              <div className="text-[11px] font-bold text-emerald-700">Resolved</div>
            </div>
          </div>
        </div>
      </div>

      {/* Product-Based Enquiry Monitoring Table */}
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-blue-100 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Product-Wise Enquiry Monitoring
            </h2>
            <p className="text-xs text-slate-500">
              Overall and {selectedMonthName} {year} enquiry counts matched against updated catalog
              products
            </p>
          </div>
          <Link
            to="/admin/enquiries"
            className="text-xs font-bold text-brand-700 hover:underline"
          >
            View All Individual Enquiries &rarr;
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-50/70 text-xs uppercase text-brand-900 font-bold">
              <tr>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Current Price</th>
                <th className="px-5 py-3.5">Last Updated</th>
                <th className="px-5 py-3.5 text-center">{selectedMonthName} Enquiries</th>
                <th className="px-5 py-3.5 text-center">Total Enquiries</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-50">
              {productRows.map((row, idx) => (
                <tr key={row.productId || idx} className="hover:bg-blue-50/30">
                  <td className="px-5 py-3.5 font-bold text-slate-900">
                    <div className="flex items-center gap-3">
                      {row.imageUrl && (
                        <img
                          src={resolveMediaUrl(row.imageUrl)}
                          alt={row.productName}
                          className="w-10 h-10 rounded-lg object-contain bg-brand-50 p-1 border border-blue-100 shrink-0"
                        />
                      )}
                      <span>{row.productName}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600 text-xs">{row.category}</td>
                  <td className="px-5 py-3.5 font-semibold text-slate-900">
                    {row.finalPrice !== null ? (
                      <div>
                        <span>{formatINR(row.finalPrice)}</span>
                        {row.discount > 0 && (
                          <span className="ml-1.5 text-[11px] px-1.5 py-0.5 rounded bg-brand-100 text-brand-800 font-bold">
                            -{row.discount}%
                          </span>
                        )}
                      </div>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">
                    {row.productUpdatedAt
                      ? new Date(row.productUpdatedAt).toLocaleDateString('en-IN')
                      : '—'}
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <span className="inline-block min-w-[2rem] px-2 py-0.5 rounded-full bg-brand-50 text-brand-800 font-bold text-xs">
                      {row.monthEnquiries}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <span className="inline-block min-w-[2rem] px-2 py-0.5 rounded-full bg-brand-700 text-white font-bold text-xs">
                      {row.totalEnquiries}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
