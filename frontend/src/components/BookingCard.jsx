import { Link } from 'react-router-dom';

// Returns true if the booking slot has already ended
const isBookingPast = (date, endTime) => {
  if (!date || !endTime) return false;
  // date is 'YYYY-MM-DD', endTime is 'HH:mm:ss'
  const endDateTime = new Date(`${date}T${endTime}`);
  return new Date() > endDateTime;
};

const BookingCard = ({ booking, onCancel }) => {
  const past = isBookingPast(booking.date, booking.endTime);

  const getStatusColor = (status) => {
    switch (status) {
      case 'CONFIRMED': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'PENDING':   return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'CANCELLED': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default:          return 'bg-white/10 text-gray-300 border-white/20';
    }
  };

  // If slot has passed and booking is confirmed, show a "Completed" badge overlay
  const showCompletedBadge = past && booking.status === 'CONFIRMED';

  return (
    <div className={`glass rounded-2xl p-6 hover:shadow-[0_10px_30px_rgba(16,185,129,0.15)] transition-all duration-300 transform hover:-translate-y-1 relative group overflow-hidden ${past ? 'opacity-80' : ''}`}>
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

      {/* Past indicator ribbon */}
      {past && booking.status !== 'CANCELLED' && (
        <div className="absolute top-3 right-3 z-20">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full bg-gray-500/20 text-gray-400 border border-gray-500/30 backdrop-blur-md">
            ✓ Completed
          </span>
        </div>
      )}

      <div className="relative z-10 flex justify-between items-start mb-6">
        <div className="pr-20">
          <h3 className="text-xl font-extrabold text-white mb-1">{booking.turfName}</h3>
          <p className="text-gray-400 text-sm flex items-center">
            <svg className="w-4 h-4 mr-1 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
            {booking.turfLocation}
          </p>
        </div>
        {/* Only show status badge if NOT showing Completed (avoid two badges) */}
        {!showCompletedBadge && (
          <span className={`px-3 py-1 text-xs font-bold rounded-full border ${getStatusColor(booking.status)} backdrop-blur-md`}>
            {booking.status}
          </span>
        )}
      </div>
      
      <div className="space-y-3 mb-6 relative z-10 bg-black/20 p-4 rounded-xl border border-white/5">
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">Date</span>
          <span className="font-semibold text-white">{booking.date}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">Time</span>
          <span className="font-semibold text-white">{booking.startTime.substring(0,5)} - {booking.endTime.substring(0,5)}</span>
        </div>
        <div className="flex justify-between text-sm border-t border-white/10 pt-2 mt-2">
          <span className="text-gray-400">Amount</span>
          <span className="font-bold text-green-400 text-lg">₹{booking.totalPrice}</span>
        </div>
      </div>

      <div className="flex gap-4 relative z-10">
        {/* Pay Now — only for PENDING and not past */}
        {booking.status === 'PENDING' && !past && (
          <Link 
            to={`/booking/${booking.id}`} 
            className="flex-1 text-center bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white py-2.5 rounded-xl font-bold transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_20px_rgba(16,185,129,0.5)]"
          >
            Pay Now
          </Link>
        )}
        
        {/* Cancel — hidden for past bookings and already-cancelled bookings */}
        {booking.status !== 'CANCELLED' && !past && (
          <button 
            onClick={() => onCancel(booking.id)}
            className="flex-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 py-2.5 rounded-xl font-bold transition-colors"
          >
            Cancel
          </button>
        )}

        {/* Past PENDING — expired unpaid slot */}
        {booking.status === 'PENDING' && past && (
          <div className="flex-1 text-center bg-gray-500/10 text-gray-500 border border-gray-500/20 py-2.5 rounded-xl font-bold text-sm cursor-not-allowed">
            Payment Window Expired
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingCard;
