import api from './api';

export const turfService = {
  getAllTurfs: async () => {
    return await api.get('/turfs');
  },
  getTurfById: async (id) => {
    return await api.get(`/turfs/${id}`);
  },
  getMyTurfs: async () => {
    return await api.get('/turfs/my-turfs');
  },
  createTurf: async (turfData) => {
    return await api.post('/turfs', turfData);
  }
};
