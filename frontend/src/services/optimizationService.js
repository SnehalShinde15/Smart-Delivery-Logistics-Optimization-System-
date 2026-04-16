import api from './api';

const optimizationService = {
  // Run optimization and save result
  async optimize(orderIds, name = null) {
    const response = await api.post('/optimize', { orderIds, name });
    return response.data;
  },

  // Get latest active optimization
  async getLatest() {
    const response = await api.get('/optimization/latest');
    return response.data;
  },

  // Get optimization by ID
  async getById(id) {
    const response = await api.get(`/optimization/${id}`);
    return response.data;
  },

  // Get all optimizations
  async getAll() {
    const response = await api.get('/optimizations');
    return response.data;
  },

  // Delete optimization
  async delete(id) {
    const response = await api.delete(`/optimization/${id}`);
    return response.data;
  },

  // Re-optimize (same as optimize - backend handles deactivation)
  async reoptimize(orderIds, name = null) {
    return this.optimize(orderIds, name);
  }
};

export default optimizationService;
