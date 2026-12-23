import { useState, useEffect, useMemo } from 'react';
import { bookingService } from '../services/bookingService';

const SlotPicker = ({ turfId, date, onSlotSelect }) => {
  const [bookedSlots, setBookedSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedStart, setSelectedStart] = useState('');
  const [selectedEnd, setSelectedEnd] = useState('');

  // Generate all possible hourly slots from 6 AM to 11 PM
  const allSlots = useMemo(() => {
    const slots = [];
    for (let i = 6; i < 23; i++) {
        const start = `${i.toString().padStart(2, '0')}:00:00`;
        const end = `${(i + 1).toString().padStart(2, '0')}:00:00`;
        slots.push({ start, end, label: `${i}:00 - ${i+1}:00` });
    }
    return slots;
  }, []);

  useEffect(() => {
    const fetchBookedSlots = async () => {
      setLoading(true);
      try {
        const response = await bookingService.getBookedSlots(turfId, date);
        setBookedSlots(response.data || []);
      } catch (error) {
        console.error('Error fetching booked slots:', error);
      } finally {
        setLoading(false);
      }
    };
    
    if (date && turfId) {
      fetchBookedSlots();
    }
    // Reset selection when date changes, but only if something was previously selected
    // to prevent unnecessary parent re-renders.
    if (selectedStart !== '' || selectedEnd !== '') {
      setSelectedStart('');
      setSelectedEnd('');
      if (onSlotSelect) {
        onSlotSelect(null, null);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, turfId]);

  const isSlotBooked = (start, end) => {
    return bookedSlots.some(b => {
      // Logic: bookedStart < requestedEnd && bookedEnd > requestedStart
      return b.startTime < end && b.endTime > start;
    });
  };

  const handleSlotClick = (slot) => {
    if (isSlotBooked(slot.start, slot.end)) return;

    if (!selectedStart || selectedStart === slot.start) {
        // Toggle selection if selecting same, or select new
        const newStart = selectedStart === slot.start ? '' : slot.start;
        const newEnd = selectedStart === slot.start ? '' : slot.end;
        setSelectedStart(newStart);
        setSelectedEnd(newEnd);
        onSlotSelect(newStart, newEnd);
    } else {
        // Allow contiguous selections could be complex, for now simple 1-hour slots or reset
        setSelectedStart(slot.start);
        setSelectedEnd(slot.end);
        onSlotSelect(slot.start, slot.end);
    }
  };

  if (loading) {
    return <div className="py-8 text-center text-gray-400 font-medium animate-pulse">Loading available slots...</div>;
  }

  if (!date) {
    return <div className="py-8 text-center text-gray-400 bg-black/20 rounded-2xl border border-white/10">Please select a date first to see availability.</div>;
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      {allSlots.map((slot) => {
        const booked = isSlotBooked(slot.start, slot.end);
        const selected = selectedStart === slot.start;
        
        return (
          <button
            key={slot.start}
            type="button"
            disabled={booked}
            onClick={() => handleSlotClick(slot)}
            className={`
              py-3.5 px-2 text-sm font-bold rounded-xl border transition-all duration-300
              ${booked 
                ? 'bg-white/5 border-white/5 text-gray-600 cursor-not-allowed line-through' 
                : selected
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 border-transparent text-white shadow-[0_0_15px_rgba(16,185,129,0.4)] transform scale-105'
                  : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/15 hover:border-white/30 hover:-translate-y-0.5'
              }
            `}
          >
            {slot.label}
          </button>
        );
      })}
    </div>
  );
};

export default SlotPicker;
