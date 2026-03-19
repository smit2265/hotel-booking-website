import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSearch, FiFilter, FiMapPin, FiStar, FiX, FiHome } from 'react-icons/fi';
import { hotelService } from '../services/hotelService';
import HotelCard from '../components/HotelCard';
import Navbar from '../components/Navbar';
import useKeyboard from '../hooks/useKeyboard';

const HotelsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    location: searchParams.get('location') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    rating: searchParams.get('rating') || ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0
  });

  useEffect(() => {
    fetchHotels();
  }, [searchParams]);

  useKeyboard({
    Escape: () => setShowFilters(false),
    Enter: () => applyFilters(),
  }, showFilters);

  const fetchHotels = async () => {
    setLoading(true);
    try {
      const params = {};
      searchParams.forEach((value, key) => {
        if (value) params[key] = value;
      });
      
      const response = await hotelService.getHotels(params);
      setHotels(response.hotels);
      setPagination({
        page: response.currentPage,
        totalPages: response.totalPages,
        total: response.total
      });
    } catch (error) {
      console.error('Error fetching hotels:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const applyFilters = () => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    setSearchParams(params);
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      location: '',
      minPrice: '',
      maxPrice: '',
      rating: ''
    });
    setSearchParams({});
  };

  const handlePageChange = (newPage) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', newPage);
    setSearchParams(params);
  };

  const hasActiveFilters = filters.search || filters.location || filters.minPrice || filters.maxPrice || filters.rating;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      <Navbar />
      
      {/* Hero Header */}
      <div className="relative bg-gradient-to-r from-primary-600 via-primary-500 to-primary-700 py-12">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Find Your Perfect Stay
            </h1>
            <p className="text-white/90 text-lg">
              Discover amazing hotels across India
            </p>
          </motion.div>

          {/* Search Bar */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-8 max-w-4xl mx-auto"
          >
            <div className="bg-white rounded-2xl shadow-2xl p-3">
              <div className="flex flex-col md:flex-row gap-2">
                <div className="flex-1 relative">
                  <FiHome className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    name="search"
                    placeholder="Hotel name..."
                    className="w-full pl-12 pr-4 py-3 rounded-xl bg-gray-50 border-0 focus:ring-2 focus:ring-primary-500"
                    value={filters.search}
                    onChange={handleFilterChange}
                  />
                </div>
                <div className="flex-1 relative">
                  <FiMapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    name="location"
                    placeholder="City..."
                    className="w-full pl-12 pr-4 py-3 rounded-xl bg-gray-50 border-0 focus:ring-2 focus:ring-primary-500"
                    value={filters.location}
                    onChange={handleFilterChange}
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className={`px-5 py-3 rounded-xl font-medium transition-all flex items-center gap-2 ${
                      showFilters || hasActiveFilters 
                        ? 'bg-primary-100 text-primary-700' 
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    <FiFilter className="w-5 h-5" />
                    Filters
                  </button>
                  <button
                    onClick={applyFilters}
                    className="px-8 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-semibold hover:shadow-lg"
                  >
                    Search
                  </button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Advanced Filters */}
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-4"
            >
              <div className="bg-white/90 rounded-2xl p-6 shadow-xl">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Min Price</label>
                    <input
                      type="number"
                      name="minPrice"
                      className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border-0 focus:ring-2 focus:ring-primary-500"
                      placeholder="0"
                      value={filters.minPrice}
                      onChange={handleFilterChange}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Max Price</label>
                    <input
                      type="number"
                      name="maxPrice"
                      className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border-0 focus:ring-2 focus:ring-primary-500"
                      placeholder="50000"
                      value={filters.maxPrice}
                      onChange={handleFilterChange}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Rating</label>
                    <select
                      name="rating"
                      className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border-0 focus:ring-2 focus:ring-primary-500"
                      value={filters.rating}
                      onChange={handleFilterChange}
                    >
                      <option value="">Any</option>
                      <option value="5">5 Star</option>
                      <option value="4">4+ Star</option>
                      <option value="3">3+ Star</option>
                    </select>
                  </div>
                  <div className="flex items-end gap-2">
                    <button onClick={applyFilters} className="flex-1 py-2.5 bg-primary-500 text-white rounded-xl font-medium">
                      Apply
                    </button>
                    <button onClick={clearFilters} className="py-2.5 px-4 bg-gray-100 text-gray-600 rounded-xl font-medium">
                      Clear
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Results Section */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Results Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-primary-100 p-3 rounded-xl">
            <FiHome className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Available Hotels</h2>
            <p className="text-gray-500">{pagination.total} hotels found</p>
          </div>
        </div>

        {/* Active Filters */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-2 mb-6">
            {filters.search && (
              <span className="bg-primary-100 text-primary-700 px-3 py-1.5 rounded-full text-sm flex items-center gap-1">
                {filters.search}
                <button onClick={() => {setFilters({...filters, search: ''}); applyFilters()}}><FiX className="w-3 h-3" /></button>
              </span>
            )}
            {filters.location && (
              <span className="bg-primary-100 text-primary-700 px-3 py-1.5 rounded-full text-sm flex items-center gap-1">
                {filters.location}
                <button onClick={() => {setFilters({...filters, location: ''}); applyFilters()}}><FiX className="w-3 h-3" /></button>
              </span>
            )}
          </div>
        )}

        {/* Loading Skeleton */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-2xl h-96 animate-pulse">
                <div className="h-56 bg-gray-200 rounded-t-2xl"></div>
                <div className="p-5 space-y-4">
                  <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : hotels.length > 0 ? (
          <>
            {/* Hotels Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {hotels.map((hotel, index) => (
                <HotelCard key={hotel._id} hotel={hotel} index={index} />
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex justify-center mt-12 gap-2">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="px-5 py-2.5 bg-white text-gray-700 rounded-xl font-medium shadow-md disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="flex items-center px-4 text-gray-600">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.totalPages}
                  className="px-5 py-2.5 bg-white text-gray-700 rounded-xl font-medium shadow-md disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl shadow-xl">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiSearch className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">No hotels found</h3>
            <p className="text-gray-500 mb-6">Try adjusting your search criteria</p>
            <button 
              onClick={clearFilters}
              className="px-8 py-3 bg-primary-500 text-white rounded-xl font-semibold"
            >
              Clear All Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default HotelsPage;
