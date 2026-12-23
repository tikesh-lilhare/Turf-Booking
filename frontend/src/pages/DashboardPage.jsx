import { useState, useEffect, useMemo } from 'react';
import { turfService } from '../services/turfService';
import { bookingService } from '../services/bookingService';

// ── Status badge helper ───────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const styles = {
    CONFIRMED: 'bg-green-500/20 text-green-400 border-green-500/30',
    PENDING:   'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    CANCELLED: 'bg-red-500/20 text-red-400 border-red-500/30',
  };
  const icons = {
    CONFIRMED: '✓',
    PENDING:   '⏳',
    CANCELLED: '✕',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-bold rounded-full border backdrop-blur-md ${styles[status] || 'bg-white/10 text-gray-300 border-white/20'}`}>
      <span>{icons[status]}</span> {status}
    </span>
  );
};

// ── Stat card ─────────────────────────────────────────────────────────────────
const StatCard = ({ icon, label, value, sub, color }) => (
  <div className={`glass rounded-2xl p-6 border border-white/5 hover:border-${color}-500/30 transition-all duration-300 hover:shadow-[0_0_30px_rgba(16,185,129,0.08)] group`}>
    <div className={`w-12 h-12 rounded-xl bg-${color}-500/10 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform`}>
      {icon}
    </div>
    <p className="text-gray-400 text-sm font-medium">{label}</p>
    <p className={`text-3xl font-extrabold text-white mt-1`}>{value}</p>
    {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
  </div>
);

// ── Main component ────────────────────────────────────────────────────────────
const DashboardPage = () => {
  const [activeTab, setActiveTab] = useState('bookings'); // 'listings' | 'bookings'
  const [turfs, setTurfs] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterTurf, setFilterTurf] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Create turf form state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '', location: '', pricePerHour: '', description: '', imageUrl: ''
  });

  const fetchMyTurfs = async () => {
    try {
      const response = await turfService.getMyTurfs();
      setTurfs(response.data || []);
    } catch {
      setError('Failed to fetch your turfs.');
    } finally {
      setLoading(false);
    }
  };

  const fetchOwnerBookings = async () => {
    setBookingsLoading(true);
    try {
      const response = await bookingService.getOwnerBookings();
      setBookings(response.data || []);
    } catch {
      // silently handle — show empty state
      setBookings([]);
    } finally {
      setBookingsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyTurfs();
    fetchOwnerBookings();
  }, []);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleCreateTurf = async (e) => {
    e.preventDefault();
    try {
      await turfService.createTurf({ ...formData, pricePerHour: parseFloat(formData.pricePerHour) });
      setShowCreateForm(false);
      setFormData({ name: '', location: '', pricePerHour: '', description: '', imageUrl: '' });
      fetchMyTurfs();
    } catch (err) {
      alert(err.message || 'Failed to create turf');
    }
  };

  // ── Derived stats ─────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const confirmed  = bookings.filter(b => b.status === 'CONFIRMED');
    const pending    = bookings.filter(b => b.status === 'PENDING');
    const cancelled  = bookings.filter(b => b.status === 'CANCELLED');
    const revenue    = confirmed.reduce((sum, b) => sum + parseFloat(b.totalPrice || 0), 0);
    return { total: bookings.length, confirmed: confirmed.length, pending: pending.length, cancelled: cancelled.length, revenue };
  }, [bookings]);

  // ── Filtered bookings ─────────────────────────────────────────────────────
  const filteredBookings = useMemo(() => {
    return bookings.filter(b => {
      if (filterStatus !== 'ALL' && b.status !== filterStatus) return false;
      if (filterTurf !== 'ALL' && String(b.turfId) !== filterTurf) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        if (!b.userName?.toLowerCase().includes(q) && !b.turfName?.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [bookings, filterStatus, filterTurf, searchQuery]);

  // ── Unique turfs for filter dropdown ─────────────────────────────────────
  const turfOptions = useMemo(() => {
    const seen = new Map();
    bookings.forEach(b => { if (!seen.has(b.turfId)) seen.set(b.turfId, b.turfName); });
    return Array.from(seen.entries()).map(([id, name]) => ({ id, name }));
  }, [bookings]);

  if (loading) return (
    <div className="min-h-screen bg-[#0b1121] flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500" />
    </div>
  );

  return (
    <div className="bg-[#0b1121] text-white min-h-screen py-24 selection:bg-green-500/30">
      {/* Ambient background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-green-500/10 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full mix-blend-screen" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-white">Owner Dashboard</h1>
            <p className="text-gray-400 mt-2 text-lg">Manage your turfs and track every booking</p>
          </div>
          <button
            onClick={() => { setShowCreateForm(!showCreateForm); setActiveTab('listings'); }}
            className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white px-6 py-3 rounded-full font-bold transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] transform hover:-translate-y-1"
          >
            {showCreateForm ? 'Cancel Form' : '+ Add New Turf'}
          </button>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl mb-6 font-medium shadow-inner">{error}</div>
        )}

        {/* ── Stats Cards (visible on Bookings tab) ── */}
        {activeTab === 'bookings' && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard icon="📅" label="Total Bookings" value={stats.total} color="green" />
            <StatCard icon="✅" label="Confirmed" value={stats.confirmed} color="green" />
            <StatCard icon="⏳" label="Pending" value={stats.pending} color="yellow" />
            <StatCard icon="💰" label="Total Revenue" value={`₹${stats.revenue.toLocaleString('en-IN')}`} sub="from confirmed bookings" color="emerald" />
          </div>
        )}

        {/* ── Tabs ── */}
        <div className="flex gap-2 mb-6 bg-white/5 border border-white/10 rounded-2xl p-1.5 w-fit">
          {[
            { id: 'bookings', label: '📋 All Bookings', count: bookings.length },
            { id: 'listings', label: '🏟️ My Listings', count: turfs.length },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center gap-2 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab.label}
              <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${activeTab === tab.id ? 'bg-white/20' : 'bg-white/10'}`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* BOOKINGS TAB                                                       */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'bookings' && (
          <div className="glass rounded-[2rem] overflow-hidden">
            {/* Toolbar */}
            <div className="px-6 py-5 border-b border-white/10 bg-black/20 flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
              <h3 className="text-xl font-bold text-white shrink-0">Customer Bookings</h3>
              <div className="flex flex-wrap gap-3 w-full lg:w-auto">
                {/* Search */}
                <div className="relative flex-1 min-w-[180px]">
                  <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                  <input
                    type="text"
                    placeholder="Search customer or turf…"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                  />
                </div>
                {/* Status filter */}
                <select
                  value={filterStatus}
                  onChange={e => setFilterStatus(e.target.value)}
                  className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-green-400 cursor-pointer"
                >
                  <option value="ALL">All Status</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="PENDING">Pending</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
                {/* Turf filter */}
                <select
                  value={filterTurf}
                  onChange={e => setFilterTurf(e.target.value)}
                  className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-green-400 cursor-pointer"
                >
                  <option value="ALL">All Turfs</option>
                  {turfOptions.map(t => (
                    <option key={t.id} value={String(t.id)}>{t.name}</option>
                  ))}
                </select>
                {/* Refresh */}
                <button
                  onClick={fetchOwnerBookings}
                  title="Refresh"
                  className="p-2.5 bg-white/5 border border-white/10 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
                </button>
              </div>
            </div>

            {bookingsLoading ? (
              <div className="flex items-center justify-center py-24">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-500" />
              </div>
            ) : filteredBookings.length > 0 ? (
              <>
                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10 bg-black/30">
                        {['#', 'Customer', 'Turf', 'Date', 'Time', 'Amount', 'Status'].map(h => (
                          <th key={h} className="text-left px-6 py-4 text-gray-400 font-semibold text-xs uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredBookings.map((b, i) => (
                        <tr key={b.id} className="hover:bg-white/5 transition-colors group">
                          <td className="px-6 py-4 text-gray-500 font-mono text-xs">#{b.id}</td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-500 to-emerald-700 flex items-center justify-center text-white font-bold text-xs shrink-0">
                                {(b.userName || 'U')[0].toUpperCase()}
                              </div>
                              <span className="font-semibold text-white">{b.userName || '—'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="font-medium text-gray-200">{b.turfName}</span>
                            <p className="text-gray-500 text-xs mt-0.5">{b.turfLocation}</p>
                          </td>
                          <td className="px-6 py-4 text-gray-300 font-medium whitespace-nowrap">{b.date}</td>
                          <td className="px-6 py-4 text-gray-300 font-medium whitespace-nowrap">
                            {b.startTime?.substring(0, 5)} – {b.endTime?.substring(0, 5)}
                          </td>
                          <td className="px-6 py-4">
                            <span className="font-bold text-green-400">₹{parseFloat(b.totalPrice).toLocaleString('en-IN')}</span>
                          </td>
                          <td className="px-6 py-4">
                            <StatusBadge status={b.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden divide-y divide-white/10">
                  {filteredBookings.map(b => (
                    <div key={b.id} className="p-5 hover:bg-white/5 transition-colors">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="font-bold text-white text-base">{b.userName}</p>
                          <p className="text-green-400 font-semibold text-sm">{b.turfName}</p>
                        </div>
                        <StatusBadge status={b.status} />
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="bg-black/20 rounded-lg px-3 py-2">
                          <p className="text-gray-500 text-xs">Date</p>
                          <p className="text-white font-medium">{b.date}</p>
                        </div>
                        <div className="bg-black/20 rounded-lg px-3 py-2">
                          <p className="text-gray-500 text-xs">Time</p>
                          <p className="text-white font-medium">{b.startTime?.substring(0,5)} – {b.endTime?.substring(0,5)}</p>
                        </div>
                        <div className="bg-black/20 rounded-lg px-3 py-2 col-span-2">
                          <p className="text-gray-500 text-xs">Amount</p>
                          <p className="text-green-400 font-bold text-lg">₹{parseFloat(b.totalPrice).toLocaleString('en-IN')}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Footer count */}
                <div className="px-6 py-4 border-t border-white/10 bg-black/20 text-sm text-gray-500">
                  Showing <span className="text-white font-semibold">{filteredBookings.length}</span> of <span className="text-white font-semibold">{bookings.length}</span> bookings
                </div>
              </>
            ) : (
              <div className="py-24 text-center">
                <span className="text-5xl block mb-4 opacity-40">📋</span>
                <p className="text-gray-400 text-lg font-medium">No bookings found</p>
                <p className="text-gray-600 text-sm mt-1">
                  {bookings.length === 0
                    ? 'No customers have booked your turfs yet.'
                    : 'Try adjusting your filters.'}
                </p>
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* LISTINGS TAB                                                       */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'listings' && (
          <>
            {showCreateForm && (
              <div className="glass rounded-[2rem] p-8 mb-8 animate-[fadeIn_0.3s_ease-out]">
                <h2 className="text-2xl font-bold mb-6 border-b border-white/10 pb-4 text-white">Add New Turf</h2>
                <form onSubmit={handleCreateTurf} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-300 mb-2">Turf Name</label>
                      <input required type="text" name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-green-400" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-300 mb-2">Location</label>
                      <input required type="text" name="location" value={formData.location} onChange={handleChange} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-green-400" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-300 mb-2">Price per Hour (₹)</label>
                      <input required type="number" min="0" step="0.01" name="pricePerHour" value={formData.pricePerHour} onChange={handleChange} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-green-400" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-300 mb-2">Image URL</label>
                      <input type="url" name="imageUrl" value={formData.imageUrl} onChange={handleChange} placeholder="https://..." className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-400" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">Description</label>
                    <textarea required rows="4" name="description" value={formData.description} onChange={handleChange} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-green-400" />
                  </div>
                  <button type="submit" className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white px-8 py-3 rounded-full font-bold transition">Save Turf</button>
                </form>
              </div>
            )}

            <div className="glass rounded-[2rem] overflow-hidden">
              <div className="px-8 py-6 border-b border-white/10 bg-black/20">
                <h3 className="text-xl font-bold text-white">Your Listings</h3>
              </div>

              {turfs.length > 0 ? (
                <div className="divide-y divide-white/10">
                  {turfs.map(turf => (
                    <div key={turf.id} className="p-8 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-white/5 transition-colors group">
                      <div className="flex items-center space-x-6 mb-4 sm:mb-0">
                        <img
                          src={turf.imageUrl || 'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?q=80&w=200&auto=format'}
                          alt={turf.name}
                          className="w-24 h-24 rounded-xl object-cover border border-white/10 shadow-lg group-hover:scale-105 transition-transform"
                        />
                        <div>
                          <h4 className="text-2xl font-extrabold text-white mb-1">{turf.name}</h4>
                          <p className="text-gray-400 text-sm mb-2 font-medium flex items-center">
                            <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                            {turf.location}
                          </p>
                          <p className="text-green-400 font-bold text-lg">₹{turf.pricePerHour}<span className="text-sm font-normal text-gray-500">/hr</span></p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {/* Booking count badge for this turf */}
                        <div className="text-center">
                          <p className="text-2xl font-extrabold text-white">{bookings.filter(b => b.turfId === turf.id && b.status !== 'CANCELLED').length}</p>
                          <p className="text-xs text-gray-500">bookings</p>
                        </div>
                        <div className="text-sm font-bold text-gray-400 bg-white/5 border border-white/10 px-4 py-2 rounded-full backdrop-blur-md">
                          ID: {turf.id}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-16 text-center text-gray-500">
                  <span className="text-4xl block mb-4">🏟️</span>
                  <p className="text-lg">You haven't listed any turfs yet.</p>
                  <p className="text-sm mt-1">Click "+ Add New Turf" to get started.</p>
                </div>
              )}
            </div>
          </>
        )}

      </div>
    </div>
  );
};

export default DashboardPage;
