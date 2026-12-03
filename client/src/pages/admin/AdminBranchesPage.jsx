import { useEffect, useState } from 'react';
import { Building2, Edit2, MapPin, Plus, Trash2, X } from 'lucide-react';
import api from '../../lib/api';
import { useSite } from '../../context/SiteContext';

const EMPTY_BRANCH = {
  name: '',
  addressLine: '',
  landmark: '',
  city: '',
  state: '',
  pincode: '',
  phone: '',
  whatsapp: '',
  mapUrl: '',
  timings: 'Mon - Sat: 9:30 AM - 8:00 PM',
  isHeadquarters: false,
  isActive: true
};

export default function AdminBranchesPage() {
  const { refreshSiteData } = useSite();
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_BRANCH);
  const [saving, setSaving] = useState(false);

  async function loadBranches() {
    setLoading(true);
    try {
      const res = await api.get('/branches', { params: { all: 'true' } });
      setBranches(res.data.branches || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBranches();
  }, []);

  function openNew() {
    setEditingId(null);
    setForm(EMPTY_BRANCH);
    setModalOpen(true);
  }

  function openEdit(branch) {
    setEditingId(branch._id);
    setForm({
      name: branch.name || '',
      addressLine: branch.addressLine || '',
      landmark: branch.landmark || '',
      city: branch.city || '',
      state: branch.state || '',
      pincode: branch.pincode || '',
      phone: branch.phone || '',
      whatsapp: branch.whatsapp || '',
      mapUrl: branch.mapUrl || '',
      timings: branch.timings || 'Mon - Sat: 9:30 AM - 8:00 PM',
      isHeadquarters: Boolean(branch.isHeadquarters),
      isActive: branch.isActive !== false
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/branches/${editingId}`, form, { useAdminAuth: true });
      } else {
        await api.post('/branches', form, { useAdminAuth: true });
      }
      setModalOpen(false);
      await loadBranches();
      await refreshSiteData();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Remove this branch location?')) return;
    await api.delete(`/branches/${id}`, { useAdminAuth: true });
    await loadBranches();
    await refreshSiteData();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Branches &amp; Expansion Locations
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Add new showroom addresses and locations as Vega Syndicate expands. Active branches
            display automatically on the User Home &amp; Contact pages.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add New Branch
        </button>
      </div>

      {loading ? (
        <div className="h-48 bg-blue-100/50 rounded-2xl animate-pulse" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {branches.map((branch) => (
            <div
              key={branch._id}
              className="bg-white rounded-2xl border border-blue-100 p-6 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900">{branch.name}</h3>
                      <div className="text-xs text-slate-500">
                        {branch.city}, {branch.state} - {branch.pincode}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {branch.isHeadquarters && (
                      <span className="px-2 py-0.5 rounded-full bg-brand-700 text-white text-[11px] font-bold">
                        HQ
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        branch.isActive
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {branch.isActive ? 'Visible on Site' : 'Hidden'}
                    </span>
                  </div>
                </div>

                <p className="text-sm text-slate-700">
                  <MapPin className="w-3.5 h-3.5 inline text-brand-600 mr-1" />
                  {branch.addressLine}
                  {branch.landmark ? ` (${branch.landmark})` : ''}
                </p>
                <div className="text-xs text-slate-500 mt-2 space-y-0.5">
                  <div>Phone: {branch.phone}</div>
                  <div>Timings: {branch.timings}</div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-blue-50 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(branch)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-blue-200 text-brand-700 hover:bg-brand-50 text-xs font-bold cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(branch._id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-extrabold text-slate-900">
                {editingId ? 'Edit Branch Location' : 'Add Branch Location'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Branch Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Vega Syndicate - Coimbatore Branch"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-blue-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={form.addressLine}
                  onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-blue-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-blue-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">State *</label>
                  <input
                    type="text"
                    required
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-blue-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Pincode *</label>
                  <input
                    type="text"
                    required
                    value={form.pincode}
                    onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-blue-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Branch Phone *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-blue-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Landmark
                  </label>
                  <input
                    type="text"
                    value={form.landmark}
                    onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-blue-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Google Maps URL
                  </label>
                  <input
                    type="url"
                    value={form.mapUrl}
                    onChange={(e) => setForm({ ...form, mapUrl: e.target.value })}
                    placeholder="https://maps.google.com/?q=..."
                    className="w-full px-3 py-2.5 rounded-xl border border-blue-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Opening Timings
                  </label>
                  <input
                    type="text"
                    value={form.timings}
                    onChange={(e) => setForm({ ...form, timings: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-blue-200 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isHeadquarters}
                    onChange={(e) => setForm({ ...form, isHeadquarters: e.target.checked })}
                  />
                  Mark as Headquarters
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  />
                  Display on User Home &amp; Contact Pages
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-blue-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-blue-200 text-slate-700 text-sm font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Branch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
