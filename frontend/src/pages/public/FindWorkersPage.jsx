import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, MapPin } from 'lucide-react';
import api from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import WorkerCard from '../../components/worker/WorkerCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export default function FindWorkersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [services, setServices] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    category: searchParams.get('category') || 'All',
    city: searchParams.get('city') || '',
    locality: searchParams.get('locality') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    minExperience: searchParams.get('minExperience') || '',
    minRating: searchParams.get('minRating') || '',
    available: searchParams.get('available') === 'true',
    verifiedOnly: searchParams.get('verifiedOnly') === 'true',
    sort: searchParams.get('sort') || 'rating',
    page: Number(searchParams.get('page')) || 1,
  });

  const debouncedQ = useDebounce(filters.q, 300);
  const debouncedCity = useDebounce(filters.city, 300);
  const debouncedLocality = useDebounce(filters.locality, 300);

  useEffect(() => {
    api.get('/services').then((res) => setServices(res.data.data || [])).catch(() => {});
  }, []);

  const fetchWorkers = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (debouncedQ) params.q = debouncedQ;
      if (filters.category && filters.category !== 'All') params.category = filters.category;
      if (debouncedCity) params.city = debouncedCity;
      if (debouncedLocality) params.locality = debouncedLocality;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      if (filters.minExperience) params.minExperience = filters.minExperience;
      if (filters.minRating) params.minRating = filters.minRating;
      if (filters.available) params.available = 'true';
      if (filters.verifiedOnly) params.verifiedOnly = 'true';
      params.sort = filters.sort;
      params.page = filters.page;
      params.limit = 12;

      const { data } = await api.get('/workers', { params });
      setWorkers(data.data || []);
      setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
    } catch {
      setWorkers([]);
    } finally {
      setLoading(false);
    }
  }, [
    debouncedQ,
    debouncedCity,
    debouncedLocality,
    filters.category,
    filters.minPrice,
    filters.maxPrice,
    filters.minExperience,
    filters.minRating,
    filters.available,
    filters.verifiedOnly,
    filters.sort,
    filters.page,
  ]);

  useEffect(() => {
    fetchWorkers();
  }, [fetchWorkers]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: key === 'page' ? value : 1 }));
    if (key === 'category') {
      const next = new URLSearchParams(searchParams);
      if (value && value !== 'All') next.set('category', value);
      else next.delete('category');
      setSearchParams(next, { replace: true });
    }
  };

  const resetFilters = () => {
    setFilters({
      q: '',
      category: 'All',
      city: '',
      locality: '',
      minPrice: '',
      maxPrice: '',
      minExperience: '',
      minRating: '',
      available: false,
      verifiedOnly: false,
      sort: 'rating',
      page: 1,
    });
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Header Search */}
      <div className="border-b border-slate-200 bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-extrabold text-slate-900">Find Local Workers</h1>
          <p className="mt-1 text-sm text-slate-600">
            Search verified professionals near you using real-time MongoDB filters.
          </p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 h-4.5 w-4.5 text-slate-400" />
              <input
                type="text"
                className="input-field pl-10"
                placeholder="Search by skill, name, or service..."
                value={filters.q}
                onChange={(e) => updateFilter('q', e.target.value)}
              />
            </div>
            <div className="relative sm:w-56">
              <MapPin className="absolute left-3.5 top-3 h-4.5 w-4.5 text-slate-400" />
              <input
                type="text"
                className="input-field pl-10"
                placeholder="City (e.g. Bengaluru)"
                value={filters.city}
                onChange={(e) => updateFilter('city', e.target.value)}
              />
            </div>
            <select
              className="input-field sm:w-48"
              value={filters.sort}
              onChange={(e) => updateFilter('sort', e.target.value)}
            >
              <option value="rating">Top Rated</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="experience">Most Experienced</option>
              <option value="newest">Newest</option>
            </select>
            <button
              onClick={() => setShowFilters((p) => !p)}
              className="btn-secondary lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </button>
          </div>
        </div>
      </div>

      {/* Body Grid */}
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[270px_1fr] lg:px-8">
        {/* Sidebar Filters */}
        <aside
          className={`${showFilters ? 'block' : 'hidden'} card h-fit space-y-5 p-5 lg:block sticky top-20`}
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <SlidersHorizontal className="h-4 w-4 text-brand-600" /> Filters
            </h2>
            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
            >
              <X className="h-3.5 w-3.5" /> Reset
            </button>
          </div>

          <div>
            <label className="label-text text-xs">Service Category</label>
            <select
              className="input-field py-2 text-xs"
              value={filters.category}
              onChange={(e) => updateFilter('category', e.target.value)}
            >
              <option value="All">All Categories</option>
              {services.map((s) => (
                <option key={s._id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-text text-xs">Locality / Area</label>
            <input
              type="text"
              className="input-field py-2 text-xs"
              placeholder="e.g. Indiranagar, Bandra"
              value={filters.locality}
              onChange={(e) => updateFilter('locality', e.target.value)}
            />
          </div>

          <div>
            <label className="label-text text-xs">Price Range (₹)</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min="0"
                className="input-field py-2 text-xs"
                placeholder="Min"
                value={filters.minPrice}
                onChange={(e) => updateFilter('minPrice', e.target.value)}
              />
              <input
                type="number"
                min="0"
                className="input-field py-2 text-xs"
                placeholder="Max"
                value={filters.maxPrice}
                onChange={(e) => updateFilter('maxPrice', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="label-text text-xs">Minimum Experience (years)</label>
            <input
              type="number"
              min="0"
              className="input-field py-2 text-xs"
              placeholder="e.g. 3"
              value={filters.minExperience}
              onChange={(e) => updateFilter('minExperience', e.target.value)}
            />
          </div>

          <div>
            <label className="label-text text-xs">Minimum Rating</label>
            <select
              className="input-field py-2 text-xs"
              value={filters.minRating}
              onChange={(e) => updateFilter('minRating', e.target.value)}
            >
              <option value="">Any Rating</option>
              <option value="4.5">4.5+ Stars</option>
              <option value="4">4.0+ Stars</option>
              <option value="3">3.0+ Stars</option>
            </select>
          </div>

          <div className="space-y-2.5 border-t border-slate-100 pt-4">
            <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={filters.available}
                onChange={(e) => updateFilter('available', e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              Available now only
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={filters.verifiedOnly}
                onChange={(e) => updateFilter('verifiedOnly', e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              Verified professionals only
            </label>
          </div>
        </aside>

        {/* Results */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-slate-600">
              Showing <span className="font-bold text-slate-900">{pagination.total}</span> matching worker{pagination.total === 1 ? '' : 's'}
            </p>
          </div>

          {loading ? (
            <LoadingSpinner label="Searching workers..." />
          ) : workers.length === 0 ? (
            <EmptyState
              title="No matching workers found"
              description="Try broadening your category, locality, or price filters."
              action={
                <button onClick={resetFilters} className="btn-primary">
                  Clear All Filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {workers.map((worker) => (
                  <WorkerCard key={worker._id} worker={worker} />
                ))}
              </div>

              {pagination.pages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button
                    disabled={pagination.page <= 1}
                    onClick={() => updateFilter('page', pagination.page - 1)}
                    className="btn-secondary px-3.5 py-2 text-xs"
                  >
                    Previous
                  </button>
                  <span className="text-xs font-semibold text-slate-600">
                    Page {pagination.page} of {pagination.pages}
                  </span>
                  <button
                    disabled={pagination.page >= pagination.pages}
                    onClick={() => updateFilter('page', pagination.page + 1)}
                    className="btn-secondary px-3.5 py-2 text-xs"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
