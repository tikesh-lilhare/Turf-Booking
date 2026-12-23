import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PaymentButton from '../components/PaymentButton';
import { bookingService } from '../services/bookingService';

const BookingPage = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBookingDetails = async () => {
      try {
        // Since we don't have a get booking by ID endpoint specifically exposed in the plan (we only have getUserBookings), 
        // we can fetch user bookings and filter, or just rely on backend to give it. But let's fetch user bookings and find this one.
        const response = await bookingService.getUserBookings();
        const found = response.data.find(b => b.id === parseInt(bookingId));
        if(found) {
            setBooking(found);
        } else {
            setError('Booking not found or access denied.');
        }
      } catch (err) {
        setError('Failed to fetch booking details.');
      } finally {
        setLoading(false);
      }
    };
    fetchBookingDetails();
  }, [bookingId]);

  const handlePaymentSuccess = () => {
    // Refresh booking status or navigate
    navigate('/my-bookings');
  };

  const handleCancel = async () => {
    try {
        await bookingService.cancelBooking(booking.id);
        navigate(`/turfs/${booking.turfId}`);
    } catch(err) {
        console.error("Failed to cancel: ", err);
    }
  };

  if (loading) return <div className="min-h-[60vh] bg-[#0b1121] flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div></div>;
  if (error) return <div className="min-h-[60vh] bg-[#0b1121] flex items-center justify-center text-red-400 font-bold text-xl">{error}</div>;
  if (!booking) return null;

  return (
    <div className="bg-[#0b1121] text-white min-h-screen py-24 relative selection:bg-green-500/30">
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-green-500/10 blur-[120px] rounded-full mix-blend-screen" />
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="glass rounded-[2rem] shadow-2xl overflow-hidden border border-white/10">
          <div className="bg-gradient-to-r from-green-600/20 to-emerald-600/20 px-8 py-8 text-center border-b border-white/10">
             <h1 className="text-3xl font-extrabold text-white mb-2 tracking-tight">Booking Details</h1>
             <p className="text-green-300">Complete your payment to confirm</p>
          </div>
          
          <div className="p-8 lg:p-12">
            <div className="bg-black/30 rounded-2xl p-8 mb-10 border border-white/5 shadow-inner">
               <h3 className="text-2xl font-extrabold text-white mb-2">{booking.turfName}</h3>
               <p className="text-gray-400 mb-8 font-medium flex items-center">
                 <svg className="w-4 h-4 mr-1.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                 {booking.turfLocation}
               </p>
               
               <div className="grid grid-cols-2 gap-y-6 gap-x-8">
                 <div>
                   <p className="text-sm text-gray-500 mb-1 uppercase tracking-wider font-semibold">Date</p>
                   <p className="font-bold text-white text-lg">{booking.date}</p>
                 </div>
                 <div>
                   <p className="text-sm text-gray-500 mb-1 uppercase tracking-wider font-semibold">Time</p>
                   <p className="font-bold text-white text-lg">{booking.startTime.substring(0,5)} - {booking.endTime.substring(0,5)}</p>
                 </div>
                 <div>
                   <p className="text-sm text-gray-500 mb-2 uppercase tracking-wider font-semibold">Status</p>
                   <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
                     {booking.status}
                   </span>
                 </div>
                 <div>
                   <p className="text-sm text-gray-500 mb-1 uppercase tracking-wider font-semibold">Total Amount</p>
                   <p className="font-extrabold text-green-400 text-2xl drop-shadow-md">₹{booking.totalPrice}</p>
                 </div>
               </div>
            </div>

            {booking.status === 'PENDING' ? (
                <div className="text-center font-medium bg-white/5 p-8 rounded-2xl border border-white/10">
                    <p className="text-sm text-gray-400 mb-6">You will be redirected to our secure payment gateway.</p>
                    <PaymentButton bookingId={booking.id} onSuccess={handlePaymentSuccess} onCancel={handleCancel} />
                    <button 
                       onClick={handleCancel}
                       className="mt-6 text-sm text-red-400 hover:text-red-300 transition-colors bg-red-500/10 px-4 py-2 rounded-lg border border-red-500/20"
                    >
                       Cancel and Release Slot
                    </button>
                </div>
            ) : (
                <div className="text-center bg-green-500/10 text-green-400 p-6 rounded-2xl border border-green-500/20 font-bold glass">
                   Booking is already {booking.status.toLowerCase()}.
                </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;
