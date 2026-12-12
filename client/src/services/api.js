// src/services/api.js
import axios from 'axios';

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '');
const API_BASE = configuredApiUrl || '/api';
export const isApiConfigured = true;

const api = axios.create({
  baseURL: API_BASE,
  timeout: 120000
});

export const resumeAPI = {
  uploadResume: async (file, jobDescription = '') => {
    const formData = new FormData();
    formData.append('resume', file);
    if (jobDescription) formData.append('jobDescription', jobDescription);
    try {
      const response = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
  compareResumes: async (files) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('resumes', file));
    try {
      const response = await api.post('/compare', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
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