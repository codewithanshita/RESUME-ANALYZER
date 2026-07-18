import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const scanningSteps = [
  { label: '📄 Parsing document...', icon: '📄' },
  { label: '🔍 Extracting text content...', icon: '🔍' },
  { label: '🧠 Analyzing skills & keywords...', icon: '🧠' },
  { label: '📊 Calculating ATS score...', icon: '📊' },
  { label: '💡 Generating recommendations...', icon: '💡' },
  { label: '✅ Finalizing analysis...', icon: '✅' }
];

const ScannerRing = ({ delay = 0, size = 120 }) => (
  <motion.div
    className="absolute rounded-full border-2 border-blue-400/30"
    style={{ width: size, height: size }}
    initial={{ scale: 0.8, opacity: 0 }}
    animate={{ scale: [0.8, 1.2, 0.8], opacity: [0, 0.5, 0] }}
    transition={{ duration: 2, repeat: Infinity, delay, ease: 'easeInOut' }}
  />
);

const PulsingDot = ({ color, delay }) => (
  <motion.div
    className="w-3 h-3 rounded-full"
    style={{ backgroundColor: color }}
    animate={{
      scale: [1, 1.6, 1],
      opacity: [0.5, 1, 0.5]
    }}
    transition={{ duration: 1.2, repeat: Infinity, delay, ease: 'easeInOut' }}
  />
);

export default function LoadingSpinner({ message = 'Analyzing resume...' }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % scanningSteps.length);
    }, 2500);

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) return 95;
        return prev + Math.random() * 3;
      });
    }, 500);

    return () => {
      clearInterval(stepInterval);
      clearInterval(progressInterval);
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      {/* Scanner animation */}
      <div className="relative w-40 h-40 mb-8">
        {/* Outer rings */}
        <ScannerRing delay={0} size={160} />
        <ScannerRing delay={0.5} size={130} />
        <ScannerRing delay={1} size={100} />

        {/* Main circle */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        >
          <div className="w-28 h-28 rounded-full border-4 border-transparent border-t-blue-500 border-r-purple-500" />
        </motion.div>

        {/* Inner pulsing core */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center backdrop-blur-sm">
            <motion.span
              className="text-3xl"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              📄
            </motion.span>
          </div>
        </motion.div>

        {/* Scanning beam */}
        <motion.div
          className="absolute left-1/2 w-0.5 h-1/2 bg-gradient-to-b from-blue-500 to-transparent origin-top"
          style={{ marginLeft: -1 }}
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        />
      </div>

      {/* Step indicator */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="text-center mb-6"
        >
          <p className="text-lg font-semibold text-gray-800 dark:text-white">
            {scanningSteps[currentStep].label}
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Progress bar */}
      <div className="w-full max-w-xs mb-4">
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
          <span>Progress</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500 rounded-full"
            style={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      {/* Pulsing dots */}
      <div className="flex gap-2">
        <PulsingDot color="#3b82f6" delay={0} />
        <PulsingDot color="#8b5cf6" delay={0.2} />
        <PulsingDot color="#3b82f6" delay={0.4} />
        <PulsingDot color="#8b5cf6" delay={0.6} />
        <PulsingDot color="#3b82f6" delay={0.8} />
      </div>
    </div>
  );
}