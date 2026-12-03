import { useEffect, useState } from 'react';
import { Filter, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import api from '../lib/api';
import ProductCard from '../components/ProductCard';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [offersOnly, setOffersOnly] = useState(false);
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.get('/products', {
          params: {
            category,
            search: search.trim() || undefined,
            minPrice: minPrice || undefined,
            maxPrice: maxPrice || undefined,
            offersOnly: offersOnly ? 'true' : undefined,
            sort
          }
        });
        if (!active) return;
        setProducts(res.data.products || []);
        setCategories(res.data.categories || []);
      } finally {
        if (active) setLoading(false);
      }
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [category, search, minPrice, maxPrice, offersOnly, sort]);

  function resetFilters() {
    setSearch('');
    setCategory('All');
    setMinPrice('');
    setMaxPrice('');
    setOffersOnly(false);
    setSort('newest');
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
          Vega Syndicate Catalog
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">
          Sewing Machines &amp; Spare Parts
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Filter by category, price range, or product name. Enquire directly with our team — no
          online checkout required.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-brand-50/70 border border-blue-100 rounded-2xl p-5 mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search machine name, spare part, SKU, or brand..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-blue-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-blue-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min ₹ Price"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-blue-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="md:col-span-2">
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max ₹ Price"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-blue-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={offersOnly}
                onChange={(e) => setOffersOnly(e.target.checked)}
                className="rounded border-blue-300 text-brand-600 focus:ring-brand-500"
              />
              Show Discounted Offers Only
            </label>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:text-brand-900 px-3 py-1.5 rounded-lg bg-white border border-blue-200 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filters
            </button>
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-brand-700" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-white border border-blue-200 text-xs font-bold text-slate-700 focus:outline-none"
            >
              <option value="newest">Sort: Latest Updated</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="discount_desc">Highest Discount</option>
              <option value="popular">Most Enquired</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4 text-sm text-slate-600">
        <span>
          Showing <strong className="text-slate-900">{products.length}</strong> products
          {category !== 'All' ? ` in ${category}` : ''}
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-96 rounded-2xl bg-blue-50 animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 bg-brand-50/40 rounded-2xl border border-blue-100">
          <Filter className="w-10 h-10 text-brand-600 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-900">No matching products found</h2>
          <p className="text-sm text-slate-600 mt-1">
            Try clearing your search or widening the price range.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 px-5 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-bold cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
