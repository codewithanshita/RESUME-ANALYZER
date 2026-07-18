// src/services/api.js
import axios from 'axios';

const API_BASE = 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 120000
});

export const resumeAPI = {
  uploadResume: async (file, jobDescription = '') => {
    const formData = new FormData();
    formData.append('resume', file);
    if (jobDescription) {
      formData.append('jobDescription', jobDescription);
    }
    
    try {
      const response = await api.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  compareResumes: async (files) => {
    const formData = new FormData();
    files.forEach((file, index) => {
      formData.append('resumes', file);
    });
    
    try {
      const response = await api.post('/compare', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  exportJSON: async (analysis) => {
    try {
      const response = await api.post('/export/json', { analysis });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  exportPDF: async (analysis, fileName = 'analysis') => {
    // This will be implemented on the frontend
    return analysis;
  },

  healthCheck: async () => {
    try {
      const response = await api.get('/health');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }
};

export default api;
