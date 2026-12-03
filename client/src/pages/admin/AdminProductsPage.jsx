import { useEffect, useState } from 'react';
import { Edit2, ImagePlus, Plus, Search, Trash2, X } from 'lucide-react';
import api, { resolveMediaUrl } from '../../lib/api';
import { formatINR } from '../../lib/enquiryChannels';

const INITIAL_FORM = {
  name: '',
  sku: '',
  category: 'Industrial Sewing Machines',
  price: '',
  discount: '0',
  description: '',
  brand: 'VegaPro',
  imageUrl: '/images/products/industrial-lockstitch.svg',
  isFeatured: false,
  inStock: true
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [photoFile, setPhotoFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  async function loadProducts() {
    setLoading(true);
    try {
      const res = await api.get('/products', { params: { search: search.trim() || undefined } });
      setProducts(res.data.products || []);
      setCategories(res.data.categories || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(loadProducts, 200);
    return () => clearTimeout(timer);
  }, [search]);

  function openCreateModal() {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setPhotoFile(null);
    setPreviewUrl(INITIAL_FORM.imageUrl);
    setErrorMsg('');
    setModalOpen(true);
  }

  function openEditModal(product) {
    setEditingId(product._id);
    setForm({
      name: product.name || '',
      sku: product.sku || '',
      category: product.category || 'Industrial Sewing Machines',
      price: String(product.price ?? ''),
      discount: String(product.discount ?? 0),
      description: product.description || '',
      brand: product.brand || 'VegaPro',
      imageUrl: product.imageUrl || '',
      isFeatured: Boolean(product.isFeatured),
      inStock: product.inStock !== false
    });
    setPhotoFile(null);
    setPreviewUrl(resolveMediaUrl(product.imageUrl || ''));
    setErrorMsg('');
    setModalOpen(true);
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSave(e) {
    e.preventDefault();
    setErrorMsg('');
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('sku', form.sku);
      fd.append('category', form.category);
      fd.append('price', form.price);
      fd.append('discount', form.discount || '0');
      fd.append('description', form.description);
      fd.append('brand', form.brand);
      fd.append('imageUrl', form.imageUrl);
      fd.append('isFeatured', String(form.isFeatured));
      fd.append('inStock', String(form.inStock));
      if (photoFile) {
        fd.append('photo', photoFile);
      }

      if (editingId) {
        await api.put(`/products/${editingId}`, fd, { useAdminAuth: true });
      } else {
        await api.post('/products', fd, { useAdminAuth: true });
      }
      setModalOpen(false);
      await loadProducts();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this product from the catalog?')) return;
    await api.delete(`/products/${id}`, { useAdminAuth: true });
    await loadProducts();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Products &amp; Offers Manager</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Update products with photo, name, price, discount %, description, and category.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add New Product
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-blue-100 p-4 shadow-xs">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name, SKU, or brand..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-blue-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-50 text-xs uppercase text-brand-900 font-bold">
              <tr>
                <th className="px-5 py-3.5">Photo &amp; Product</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5">Discount</th>
                <th className="px-5 py-3.5">Enquiries</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-50">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    Loading products...
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p._id} className="hover:bg-blue-50/30">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveMediaUrl(p.imageUrl)}
                          alt={p.name}
                          className="w-12 h-12 rounded-xl object-contain bg-brand-50 p-1 border border-blue-100 shrink-0"
                        />
                        <div>
                          <div className="font-bold text-slate-900">{p.name}</div>
                          <div className="text-xs text-slate-500">
                            {p.sku ? `${p.sku} • ` : ''}
                            {p.isFeatured ? 'Featured • ' : ''}
                            {p.inStock ? 'Available' : 'On Order'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium text-slate-600">{p.category}</td>
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-brand-800">{formatINR(p.finalPrice)}</div>
                      {p.discount > 0 && (
                        <div className="text-xs text-slate-400 line-through">
                          {formatINR(p.price)}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      {p.discount > 0 ? (
                        <span className="px-2.5 py-1 rounded-full bg-brand-100 text-brand-800 text-xs font-bold">
                          {p.discount}% OFF
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">None</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-bold text-slate-700">{p.enquiryCount || 0}</td>
                    <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-blue-200 text-brand-700 hover:bg-brand-50 text-xs font-bold cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p._id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-extrabold text-slate-900">
                {editingId ? 'Update Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              {/* Photo Upload + Preview */}
              <div className="bg-brand-50/70 border border-blue-100 rounded-2xl p-4 flex flex-wrap items-center gap-4">
                <img
                  src={previewUrl || '/images/products/industrial-lockstitch.svg'}
                  alt="Preview"
                  className="w-24 h-24 rounded-xl object-contain bg-white border border-blue-200 p-2"
                />
                <div className="flex-1 min-w-[200px] space-y-2">
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold cursor-pointer">
                    <ImagePlus className="w-4 h-4" />
                    Upload Photo File
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Or Image URL / Path
                    </label>
                    <input
                      type="text"
                      value={form.imageUrl}
                      onChange={(e) => {
                        setForm({ ...form, imageUrl: e.target.value });
                        if (!photoFile) setPreviewUrl(e.target.value);
                      }}
                      className="w-full px-3 py-1.5 rounded-lg bg-white border border-blue-200 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-blue-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-blue-200 text-sm"
                  >
                    {(categories.length
                      ? categories
                      : [
                          'Industrial Sewing Machines',
                          'Domestic Sewing Machines',
                          'Overlock & Interlock',
                          'Embroidery Machines',
                          'Motors & Stands',
                          'Spare Parts & Needles',
                          'Bobbins & Hooks',
                          'Presser Feet & Attachments'
                        ]
                    ).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-blue-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Discount (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="90"
                    value={form.discount}
                    onChange={(e) => setForm({ ...form, discount: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-blue-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">SKU</label>
                  <input
                    type="text"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-blue-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Brand</label>
                  <input
                    type="text"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-blue-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-blue-200 text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  Feature on Home Page
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.inStock}
                    onChange={(e) => setForm({ ...form, inStock: e.target.checked })}
                  />
                  Available in Stock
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
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
