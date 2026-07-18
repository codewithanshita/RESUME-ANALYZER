// src/hooks/useAnalysis.js
import { create } from 'zustand';

const useAnalysisStore = create((set) => ({
  analysis: null,
  history: [],
  currentFile: null,
  loading: false,
  error: null,
  
  setAnalysis: (analysis) => set({ analysis }),
  setCurrentFile: (file) => set({ currentFile: file }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  
  addToHistory: (item) => set((state) => ({
    history: [item, ...state.history].slice(0, 10) // Keep last 10
  })),
  
  clearAnalysis: () => set({ analysis: null, currentFile: null, error: null }),
  clearHistory: () => set({ history: [] })
}));

export default useAnalysisStore;
