import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { turfService } from '../services/turfService';
import { bookingService } from '../services/bookingService';
import SlotPicker from '../components/SlotPicker';
import { useAuth } from '../hooks/useAuth';

const TurfDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, user } = useAuth();
  
  const [turf, setTurf] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [selectedDate, setSelectedDate] = useState('');
  const [slot, setSlot] = useState({ start: null, end: null });

  useEffect(() => {
    const fetchTurfDetails = async () => {
      try {
        const response = await turfService.getTurfById(id);
        setTurf(response.data);
      } catch (err) {
        setError('Turf not found.');
      } finally {
        setLoading(false);
      }
    };
    fetchTurfDetails();
    
    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    setSelectedDate(today);
  }, [id]);

  const handleSlotSelect = (start, end) => {
    setSlot({ start, end });
  };

  const handleBooking = async () => {
    if (!token) {
      navigate('/login');
      return;
    }
    
    // Validate role
    const userRole = user?.role?.replace('ROLE_', '');
    if(userRole && !['CUSTOMER', 'OWNER', 'ADMIN'].includes(userRole)){
       setError('UnAuthorized to book turfs');
       return;
    }

    if (!selectedDate || !slot.start || !slot.end) {
      setError('Please select a date and time slot.');
      return;
    }

    setBookingLoading(true);
    setError('');

    try {
      const response = await bookingService.createBooking({
        turfId: parseInt(id),
        date: selectedDate,
        startTime: slot.start,
        endTime: slot.end
      });
      
      const newBookingId = response.data.id;
      // Navigate to booking summary page to complete payment
      navigate(`/booking/${newBookingId}`);
      
    } catch (err) {
      if(err.data && typeof err.data === 'string') {
        setError(err.data);
      } else {
        setError(err.message || 'Failed to create booking.');
      }
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-[#0b1121] flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div></div>;
  if (!turf) return <div className="min-h-screen bg-[#0b1121] flex items-center justify-center text-red-500 text-xl font-bold">Turf not found</div>;

  return (
    <div className="bg-[#0b1121] text-white min-h-screen py-24 selection:bg-green-500/30 relative">
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full mix-blend-screen" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass rounded-[2rem] shadow-2xl overflow-hidden mb-10 flex flex-col lg:flex-row border border-white/10">
          {/* Turf Image */}
          <div className="lg:w-1/2 relative bg-black/50">
            <img 
              src={turf.imageUrl || "https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?q=80&w=1000&auto=format&fit=crop"} 
              alt={turf.name} 
              className="w-full h-full object-cover min-h-[400px] lg:min-h-full"
            />
            <div className="absolute top-6 left-6 bg-black/40 backdrop-blur-md px-5 py-2.5 rounded-full font-bold text-green-400 border border-white/10 shadow-[0_4px_15px_rgba(0,0,0,0.5)]">
              ₹{turf.pricePerHour} / hour
            </div>
          </div>
          
          {/* Turf Details & Booking Form */}
          <div className="lg:w-1/2 p-8 lg:p-12 flex flex-col bg-black/20">
            <div className="mb-8">
               <h1 className="text-4xl lg:text-5xl font-extrabold text-white mb-4 tracking-tight drop-shadow-sm">{turf.name}</h1>
               <p className="text-gray-400 flex items-center text-lg font-medium">
                 <svg className="w-5 h-5 mr-1.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                 {turf.location}
               </p>
            </div>
            
            <p className="text-gray-300 leading-relaxed mb-10 text-lg">{turf.description}</p>
            <hr className="border-white/10 mb-10" />

            <div className="flex-grow">
               <h3 className="text-2xl font-bold text-white mb-6">Book a Slot</h3>
               
               {error && (
                 <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl mb-6 shadow-inner">
                   <p className="font-semibold">{error}</p>
                 </div>
               )}

               <div className="mb-8">
                 <label className="block text-sm font-semibold text-gray-400 mb-2 uppercase tracking-wider">Select Date</label>
                 <input 
                   type="date" 
                   value={selectedDate}
                   min={new Date().toISOString().split('T')[0]} // restrict past dates
                   onChange={(e) => setSelectedDate(e.target.value)}
                   className="w-full sm:w-1/2 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-green-400 font-bold"
                 />
               </div>

               <div className="mb-10">
                 <label className="block text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wider">Select Time Slot (Hourly)</label>
                 <SlotPicker 
                   turfId={turf.id} 
                   date={selectedDate} 
                   onSlotSelect={handleSlotSelect} 
                 />
               </div>
            </div>

            <button
               onClick={handleBooking}
               disabled={bookingLoading || !slot.start}
               className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white font-bold py-4 rounded-xl shadow-[0_10px_20px_-10px_rgba(16,185,129,0.5)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed mt-auto text-lg hover:-translate-y-0.5"
            >
              {bookingLoading ? 'Processing...' : (slot.start ? 'Proceed to Confirmation' : 'Select a slot to book')}
            </button>
            {!token && <p className="text-center text-sm text-gray-400 mt-4">You will be redirected to login first.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TurfDetailPage;
