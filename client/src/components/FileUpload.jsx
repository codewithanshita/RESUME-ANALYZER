import React, { useRef, useState } from 'react';
import { FiUploadCloud, FiX, FiFileText, FiCheck } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const Particles = () => (
  <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
    {[...Array(8)].map((_, i) => (
      <motion.div
        key={i}
        style={{ position: 'absolute', width: 6, height: 6, borderRadius: '50%', background: 'rgba(139, 92, 246, 0.4)' }}
        initial={{ x: '50%', y: '50%', scale: 0 }}
        animate={{
          x: `${15 + Math.random() * 70}%`,
          y: `${15 + Math.random() * 70}%`,
          scale: [0, 1.5, 0],
          opacity: [0, 0.6, 0],
        }}
        transition={{ duration: 2 + Math.random(), repeat: Infinity, delay: i * 0.25, ease: 'easeOut' }}
      />
    ))}
  </div>
);

const ScanLine = () => (
  <motion.div
    style={{ position: 'absolute', left: 0, right: 0, height: 2, background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.6), transparent)' }}
    initial={{ top: '0%' }}
    animate={{ top: '100%' }}
    transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
  />
);

export default function FileUpload({ onFileSelect, selectedFile }) {
  const fileInputRef = useRef(null);
  const [isDragActive, setIsDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(e.type === 'dragenter' || e.type === 'dragover');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const f = e.dataTransfer.files[0];
      if (f.type === 'application/pdf') onFileSelect(f);
      else alert('Please upload a PDF file');
    }
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) onFileSelect(e.target.files[0]);
  };

  const zoneClass = `upload-zone${isDragActive ? ' drag-active' : ''}${selectedFile ? ' has-file' : ''}`;

  return (
    <div style={{ position: 'relative' }}>
      <motion.div
        className={zoneClass}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        animate={isDragActive ? { scale: 1.01 } : { scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        style={{ padding: '3rem 2rem', textAlign: 'center', cursor: 'pointer' }}
      >
        <input ref={fileInputRef} type="file" accept=".pdf" onChange={handleChange} style={{ display: 'none' }} />

        <AnimatePresence>{isDragActive && <ScanLine />}</AnimatePresence>
        <AnimatePresence>{isDragActive && <Particles />}</AnimatePresence>

        <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <AnimatePresence mode="wait">
            {selectedFile ? (
              <motion.div
                key="selected"
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 180 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                className="upload-icon-wrapper"
                style={{ background: 'rgba(52, 211, 153, 0.1)', borderColor: 'rgba(52, 211, 153, 0.3)' }}
              >
                <FiFileText size={28} style={{ color: '#34d399' }} />
              </motion.div>
            ) : isDragActive ? (
              <motion.div
                key="dragging"
                initial={{ scale: 0.8 }}
                animate={{ scale: 1.15 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300 }}
                className="upload-icon-wrapper"
              >
                <FiUploadCloud size={28} style={{ color: '#a78bfa' }} />
              </motion.div>
            ) : (
              <motion.div key="idle" className="upload-icon-wrapper">
                <motion.div animate={{ y: [0, -5, 0] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}>
                  <FiUploadCloud size={28} style={{ color: 'rgba(167, 139, 250, 0.6)' }} />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            <motion.p style={{ fontSize: '1.1rem', fontWeight: 600, color: '#f1f5f9', marginBottom: 4 }}
              animate={isDragActive ? { scale: 1.05 } : { scale: 1 }}>
              {isDragActive ? '🎯 Drop your resume here!' : selectedFile ? '✅ File ready for analysis' : 'Upload Your Resume'}
            </motion.p>
            <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.4)' }}>
              {isDragActive ? 'Release to upload' : 'Click to upload or drag and drop'}
            </p>
            <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.25)', marginTop: 6 }}>PDF (up to 10MB)</p>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {selectedFile && (
          <motion.div
            initial={{ opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -8, height: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            style={{
              marginTop: 12,
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '0.75rem 1rem',
              background: 'rgba(52, 211, 153, 0.06)',
              border: '1px solid rgba(52, 211, 153, 0.2)',
              borderRadius: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.1 }}
                style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(52,211,153,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <FiCheck size={14} style={{ color: '#34d399' }} />
              </motion.div>
              <div>
                <p style={{ fontSize: '0.85rem', fontWeight: 600, color: '#e2e8f0' }}>{selectedFile.name}</p>
                <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.35)' }}>{(selectedFile.size / 1024).toFixed(1)} KB</p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={(e) => { e.stopPropagation(); onFileSelect(null); }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: 'rgba(255,255,255,0.4)', borderRadius: 6, transition: 'color 0.2s' }}
              onMouseEnter={(e) => e.currentTarget.style.color = '#f87171'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}
            >
              <FiX size={18} />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}