import api from './api';

export const bookingService = {
  createBooking: async (bookingData) => {
    return await api.post('/bookings/create', bookingData);
  },
  getUserBookings: async () => {
    return await api.get('/bookings/user');
  },
  getOwnerBookings: async () => {
    return await api.get('/bookings/owner');
  },
  cancelBooking: async (id) => {
    return await api.delete(`/bookings/${id}`);
  },
  getBookedSlots: async (turfId, date) => {
    return await api.get('/bookings/slots', { params: { turfId, date } });
  }
};
