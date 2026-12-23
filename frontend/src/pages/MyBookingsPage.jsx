import { useState, useEffect } from 'react';
import { bookingService } from '../services/bookingService';
import BookingCard from '../components/BookingCard';

const MyBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBookings = async () => {
    try {
      const response = await bookingService.getUserBookings();
      // sort by date descending
      const sorted = (response.data || []).sort((a,b) => new Date(b.date) - new Date(a.date));
      setBookings(sorted);
    } catch (err) {
      setError('Failed to load your bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (id) => {
    if(window.confirm('Are you sure you want to cancel this booking?')) {
        try {
            await bookingService.cancelBooking(id);
            // Refresh list
            fetchBookings();
        } catch(err) {
            alert(err.response?.data?.message || err.message || 'Failed to cancel booking');
        }
    }
  };

  if (loading) return <div className="min-h-screen bg-[#0b1121] flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div></div>;

  return (
    <div className="bg-[#0b1121] text-white min-h-screen py-24 selection:bg-green-500/30">
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-green-500/10 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full mix-blend-screen" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-12">
          <h1 className="text-4xl font-extrabold text-white tracking-tight">My Bookings</h1>
          <p className="text-gray-400 mt-2 text-lg">Manage your past and upcoming turf bookings</p>
        </div>

        {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl mb-6 font-medium shadow-inner">{error}</div>
        )}

        {bookings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {bookings.map((booking) => (
              <BookingCard key={booking.id} booking={booking} onCancel={handleCancel} />
            ))}
          </div>
        ) : (
          <div className="glass rounded-[2rem] p-16 text-center">
            <span className="text-5xl block mb-4 opacity-50">📅</span>
            <h3 className="text-2xl font-bold text-white mb-2">No bookings yet</h3>
            <p className="text-gray-400 text-lg">You haven't made any turf bookings.</p>
            <button onClick={() => window.location.href = '/'} className="mt-8 bg-white/10 hover:bg-white/20 border border-white/20 text-white px-8 py-3 rounded-full font-bold transition">Explore Turfs</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookingsPage;
