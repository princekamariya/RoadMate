import apiClient from './apiClient';

const customerApi = {
  // Vehicle Management
  getVehicles: async () => {
    try {
      const response = await apiClient.get('/customer/vehicles');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  addVehicle: async (vehicleData) => {
    try {
      const response = await apiClient.post('/customer/vehicles', vehicleData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  updateVehicle: async (vehicleId, vehicleData) => {
    try {
      const response = await apiClient.put(`/customer/vehicles/${vehicleId}`, vehicleData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  deleteVehicle: async (vehicleId) => {
    try {
      const response = await apiClient.delete(`/customer/vehicles/${vehicleId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  setDefaultVehicle: async (vehicleId) => {
    try {
      const response = await apiClient.patch(`/customer/vehicles/${vehicleId}/default`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Mechanic Discovery
  getNearbyMechanics: async (params = {}) => {
    try {
      const response = await apiClient.get('/customer/mechanics/nearby', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getMechanicDetails: async (mechanicId) => {
    try {
      const response = await apiClient.get(`/customer/mechanics/${mechanicId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Service Requests
  getServiceRequests: async (params = {}) => {
    try {
      const response = await apiClient.get('/customer/service-requests', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Price Revision — approve mechanic's revised price
  approvePriceRevision: async (requestId) => {
    try {
      const response = await apiClient.post(`/customer/requests/${requestId}/approve-price`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Price Revision — reject mechanic's revised price, find another mechanic
  rejectPriceRevision: async (requestId) => {
    try {
      const response = await apiClient.post(`/customer/requests/${requestId}/reject-price`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Customer revises their own quoted price and re-broadcasts to all mechanics
  reviseQuotation: async (requestId, quotation) => {
    try {
      const response = await apiClient.patch(`/customer/requests/${requestId}/revise-price`, { quotation });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Upload / change profile photo
  uploadAvatar: async (formData) => {
    try {
      const response = await apiClient.post('/customer/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update customer profile info (name, phone, address)
  updateProfile: async (profileData) => {
    try {
      const response = await apiClient.patch('/customer/profile', profileData);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

export default customerApi;
