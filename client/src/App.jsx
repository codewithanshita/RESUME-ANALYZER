import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiRotateCcw, FiDownload } from 'react-icons/fi';
import './App.css';
import api, { isApiConfigured } from './services/api';
import FileUpload from './components/FileUpload';
import LoadingSpinner from './components/LoadingSpinner';
import ThemeToggle from './components/ThemeToggle';
import ProfileSummary from './components/ProfileSummary';
import ATSScoreDashboard from './components/ATSScoreDashboard';
import KeywordsSection from './components/KeywordsSection';
import SkillsAnalysis from './components/SkillsAnalysis';
import ImprovementSuggestions from './components/ImprovementSuggestions';
import CareerCoachSection from './components/CareerCoachSection';
import LearningRoadmap from './components/LearningRoadmap';
import ProjectRecommendations from './components/ProjectRecommendations';
import JobRecommendations from './components/JobRecommendations';
import AIChatBot from './components/AIChatBot';
import { exportToJSON, exportToPDF } from './utils/exportUtils';

const BackgroundOrbs = () => (
  <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
    <motion.div style={{ position: 'absolute', width: 700, height: 700, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,58,237,0.15), transparent 70%)', filter: 'blur(80px)', top: '-15%', left: '-10%' }} animate={{ x: [0, 80, -40, 0], y: [0, -60, 40, 0] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }} />
    <motion.div style={{ position: 'absolute', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(59,130,246,0.12), transparent 70%)', filter: 'blur(80px)', top: '40%', right: '-15%' }} animate={{ x: [0, -60, 30, 0], y: [0, 50, -30, 0] }} transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }} />
    <motion.div style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(236,72,153,0.1), transparent 70%)', filter: 'blur(80px)', bottom: '-5%', left: '30%' }} animate={{ x: [0, 40, -20, 0], y: [0, -40, 60, 0] }} transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }} />
  </div>
);

const stagger = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.1 } } };
const fadeUp = { hidden: { opacity: 0, y: 32 }, visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 90, damping: 16 } } };

const features = [
  { icon: '🎯', title: 'ATS Score', desc: "Get your resume's compatibility score", color: 'red' },
  { icon: '💼', title: 'Job Matching', desc: 'See how well your resume matches jobs', color: 'blue' },
  { icon: '🔑', title: 'Missing Keywords', desc: 'Discover keywords to boost your score', color: 'yellow' },
  { icon: '🛠️', title: 'Skills Analysis', desc: 'Identify skills you need to develop', color: 'green' },
  { icon: '✨', title: 'Improvements', desc: 'Get actionable tips to improve your resume', color: 'purple' },
  { icon: '🗺️', title: 'Learning Path', desc: 'Build personalized learning roadmap', color: 'pink' },
];

const tabs = [
  { id: 'profile', label: 'Profile', icon: '👤' },
  { id: 'ats', label: 'ATS Score', icon: '🎯' },
  { id: 'keywords', label: 'Keywords', icon: '🔑' },
  { id: 'skills', label: 'Skills', icon: '🛠️' },
  { id: 'improvements', label: 'Improvements', icon: '✨' },
  { id: 'coach', label: 'Career Coach', icon: '💼' },
  { id: 'roadmap', label: 'Roadmap', icon: '🗺️' },
  { id: 'projects', label: 'Projects', icon: '🚀' },
  { id: 'jobs', label: 'Job Roles', icon: '📋' },
];

function App() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('profile');
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') !== 'light');
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('resumeHistory') || '[]'); } catch { return []; }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const uploadResume = async () => {
    if (!file) { setError('Please select a PDF file'); return; }
    if (!isApiConfigured) {
      setError('The analysis service is not configured for this deployment. Set VITE_API_URL to your deployed backend URL, then redeploy the client.');
      return;
    }

    const fd = new FormData();
    fd.append('resume', file);
    if (jobDescription) fd.append('jobDescription', jobDescription);
    try {
      setLoading(true); setError('');
      const res = await api.post('/upload', fd, { timeout: 180000 });
      if (res.data.success) {
        setAnalysis(res.data.data.analysis);
        const item = { id: Date.now(), fileName: file.name, date: new Date().toLocaleString(), analysis: res.data.data.analysis };
        const h = [item, ...history].slice(0, 5);
        setHistory(h);
        localStorage.setItem('resumeHistory', JSON.stringify(h));
        setActiveTab('profile');
      } else { setError(res.data.message || 'Analysis failed'); }
    } catch (e) {
      setError(
        e.response?.data?.message ||
        (e.code === 'ECONNABORTED'
          ? 'Analysis timed out. Please try again.'
          : !e.response
            ? 'Unable to reach the analysis server. Check that the backend is running and VITE_API_URL points to it.'
            : e.message || 'Upload failed')
      );
    } finally { setLoading(false); }
  };

  const renderContent = () => {
    if (!analysis) return null;
    const map = { profile: <ProfileSummary analysis={analysis} />, ats: <ATSScoreDashboard analysis={analysis} />, keywords: <KeywordsSection analysis={analysis} />, skills: <SkillsAnalysis analysis={analysis} />, improvements: <ImprovementSuggestions analysis={analysis} />, coach: <CareerCoachSection analysis={analysis} />, roadmap: <LearningRoadmap analysis={analysis} />, projects: <ProjectRecommendations analysis={analysis} />, jobs: <JobRecommendations analysis={analysis} /> };
    return map[activeTab] || map.profile;
  };

  return (
    <div className="min-h-screen" style={{ color: '#e2e8f0' }}>
      <BackgroundOrbs />

      {/* Full-screen loading overlay */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 100,
              background: 'rgba(10, 1, 24, 0.85)',
              backdropFilter: 'blur(12px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              className="glass-card gradient-border"
              style={{ padding: '3rem 4rem', maxWidth: 480, width: '90%', textAlign: 'center' }}
            >
              <LoadingSpinner message="Analyzing your resume..." />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>

        {/* ── HEADER ── */}
        <motion.header className="app-header" style={{ position: 'sticky', top: 0, zIndex: 40 }} initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 80, damping: 16 }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <motion.span style={{ fontSize: '1.8rem' }} animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>📄</motion.span>
              <h1 className="gradient-text" style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0 }}>ATS Resume Analyzer</h1>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <ThemeToggle isDark={isDark} setIsDark={setIsDark} />
              {analysis && (
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ display: 'flex', gap: 8 }}>
                  <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => exportToJSON(analysis, 'resume-analysis')} style={{ padding: '0.5rem 1rem', background: 'rgba(99,102,241,0.2)', color: '#a5b4fc', borderRadius: 10, border: '1px solid rgba(99,102,241,0.3)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <FiDownload size={14} /> JSON
                  </motion.button>
                  <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => { const el = document.getElementById('analysisContent'); if (el) exportToPDF(el, 'resume-analysis'); }} style={{ padding: '0.5rem 1rem', background: 'rgba(239,68,68,0.2)', color: '#fca5a5', borderRadius: 10, border: '1px solid rgba(239,68,68,0.3)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <FiDownload size={14} /> PDF
                  </motion.button>
                </motion.div>
              )}
            </div>
          </div>
        </motion.header>

        {/* ── MAIN ── */}
        <main style={{ flex: 1, maxWidth: 1200, width: '100%', margin: '0 auto', padding: '2rem 1.5rem' }}>
          {!analysis ? (
            <motion.div variants={stagger} initial="hidden" animate="visible">
              {/* Hero card */}
              <motion.div variants={fadeUp} className="glass-card gradient-border" style={{ padding: '3rem', marginBottom: '2.5rem' }}>
                <motion.h2 className="gradient-text" style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '0.5rem' }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                  AI-Powered Resume Analysis
                </motion.h2>
                <motion.p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '1rem', marginBottom: '2rem', maxWidth: 600 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
                  Upload your resume and get instant AI-driven insights to optimize it for ATS systems and improve your career prospects.
                </motion.p>
                <FileUpload onFileSelect={setFile} selectedFile={file} />
                <div style={{ marginTop: '1.5rem' }}>
                  <label style={{ display: 'block' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: 8 }}>📋 Job Description (Optional)</span>
                    <textarea className="premium-textarea" value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} placeholder="Paste a job description for better job match analysis..." rows={4} />
                    <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)', marginTop: 8 }}>Adding a job description helps us calculate better job match percentage</p>
                  </label>
                </div>
                <motion.button className="cta-button" onClick={uploadResume} disabled={loading || !file} whileHover={!loading && file ? { scale: 1.01 } : {}} whileTap={!loading && file ? { scale: 0.99 } : {}} style={{ marginTop: '1.5rem' }}>
                  {loading && <span className="shimmer" />}
                  <span style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                    {loading ? (<><span style={{ width: 20, height: 20, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', animation: 'spin 0.6s linear infinite', display: 'inline-block' }} /> Analyzing...</>) : (<>⚡ Analyze Resume</>)}
                  </span>
                </motion.button>
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                <AnimatePresence>
                  {error && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ marginTop: 16, padding: '1rem 1.25rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 12, color: '#fca5a5', fontSize: '0.9rem' }}>
                      {error}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Features grid */}
              <motion.div variants={stagger} initial="hidden" animate="visible" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
                {features.map((f, i) => (
                  <motion.div key={i} variants={fadeUp} whileHover={{ y: -6, scale: 1.02 }} className={`feature-card ${f.color}`}>
                    <span className="feature-icon">{f.icon}</span>
                    <h3>{f.title}</h3>
                    <p>{f.desc}</p>
                  </motion.div>
                ))}
              </motion.div>

              {/* History */}
              <AnimatePresence>
                {history.length > 0 && (
                  <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: 0.3 }} className="glass-card" style={{ padding: '1.5rem', marginTop: '2.5rem' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>📂 Recent Analyses</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {history.map((item, i) => (
                        <motion.button key={item.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} whileHover={{ x: 4 }} onClick={() => setAnalysis(item.analysis)} className="history-item">
                          <div><p style={{ fontWeight: 600, color: '#e2e8f0' }}>{item.fileName}</p><p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.35)' }}>{item.date}</p></div>
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 80 }}>
              {/* Results header */}
              <motion.div className="glass-card" style={{ padding: '1.25rem 1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <div>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f1f5f9' }}>Analysis Results</h2>
                  <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.4)' }}>{file?.name}</p>
                </div>
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => { setAnalysis(null); setFile(null); setJobDescription(''); setError(''); setActiveTab('profile'); }} style={{ padding: '0.6rem 1.25rem', background: 'rgba(139,92,246,0.2)', color: '#c4b5fd', borderRadius: 10, border: '1px solid rgba(139,92,246,0.3)', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FiRotateCcw size={16} /> New Analysis
                </motion.button>
              </motion.div>

              {/* Tabs */}
              <motion.div className="glass-card" style={{ marginBottom: '1.5rem', overflow: 'hidden' }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                <div className="tabs-bar">
                  {tabs.map((t) => (
                    <button key={t.id} className={`tab-item ${activeTab === t.id ? 'active' : ''}`} onClick={() => setActiveTab(t.id)}>
                      <span style={{ marginRight: 6 }}>{t.icon}</span>{t.label}
                    </button>
                  ))}
                </div>
              </motion.div>

              {/* Tab content */}
              <AnimatePresence mode="wait">
                <motion.div key={activeTab} id="analysisContent" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.2 }}>
                  {renderContent()}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </main>

        {/* ── FOOTER ── */}
        <motion.footer className="app-footer" style={{ padding: '2rem', textAlign: 'center', marginTop: 'auto' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
          <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            © ATS Resume Analyzer. Built with
            <motion.span animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 1.2, repeat: Infinity }} style={{ display: 'inline-block' }}>💜</motion.span>
            for career growth.
          </p>
        </motion.footer>
      </div>

      {/* AI Chatbot */}
      {analysis && <AIChatBot analysis={analysis} />}
    </div>
  );
}

export default App;
