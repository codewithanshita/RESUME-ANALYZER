import React from 'react';
import { motion } from 'framer-motion';
import { getScoreColor } from '../utils/formatters';

export default function ProgressBar({ value, max = 100, label = '', showLabel = true }) {
  const percentage = (value / max) * 100;

  const getBarColor = (val) => {
    if (val >= 80) return 'from-green-400 to-emerald-500';
    if (val >= 60) return 'from-yellow-400 to-amber-500';
    if (val >= 40) return 'from-orange-400 to-red-500';
    return 'from-red-400 to-red-600';
  };

  return (
    <div className="space-y-2">
      {showLabel && (
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
          <motion.span
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="text-sm font-bold text-gray-900 dark:text-white"
          >
            {value}%
          </motion.span>
        </div>
      )}
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
        <motion.div
          className={`h-full bg-gradient-to-r ${getBarColor(value)} rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
        />
      </div>
    </div>
  );
}