import React from 'react';
import Chip from './Chip';
import { FiPlus, FiAlertTriangle, FiInfo, FiAlertCircle } from 'react-icons/fi';
import { motion } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, x: -20, scale: 0.95 },
  visible: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { type: 'spring', stiffness: 200, damping: 20 }
  }
};

const ImportanceIcon = ({ importance }) => {
  switch (importance) {
    case 'Critical':
      return <FiAlertCircle className="text-red-500" />;
    case 'High':
      return <FiAlertTriangle className="text-orange-500" />;
    default:
      return <FiInfo className="text-blue-500" />;
  }
};

const ImportanceBar = ({ importance }) => {
  const widths = { Critical: '100%', High: '75%', Medium: '50%', Low: '25%' };
  const colors = {
    Critical: 'from-red-500 to-red-600',
    High: 'from-orange-500 to-amber-500',
    Medium: 'from-yellow-500 to-amber-400',
    Low: 'from-blue-400 to-blue-500'
  };
  return (
    <div className="w-24 h-1.5 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
      <motion.div
        className={`h-full bg-gradient-to-r ${colors[importance] || colors.Medium} rounded-full`}
        initial={{ width: 0 }}
        animate={{ width: widths[importance] || '50%' }}
        transition={{ duration: 0.8, delay: 0.2 }}
      />
    </div>
  );
};

export default function KeywordsSection({ analysis }) {
  const { missingKeywords } = analysis;

  if (!missingKeywords || missingKeywords.length === 0) {
    return null;
  }

  // Count by importance
  const criticalCount = missingKeywords.filter(k => k.importance === 'Critical').length;
  const highCount = missingKeywords.filter(k => k.importance === 'High').length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
          🔑 Missing Keywords
        </h3>
        <div className="flex gap-2">
          <span className="px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200 text-sm font-semibold">
            {missingKeywords.length} total
          </span>
          {criticalCount > 0 && (
            <span className="px-3 py-1 rounded-full bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 text-sm font-semibold">
              {criticalCount} critical
            </span>
          )}
        </div>
      </div>

      {/* Summary bar */}
      <div className="flex gap-4 mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <span className="text-sm text-gray-600 dark:text-gray-400">Critical: {criticalCount}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-orange-500" />
          <span className="text-sm text-gray-600 dark:text-gray-400">High: {highCount}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-yellow-500" />
          <span className="text-sm text-gray-600 dark:text-gray-400">Other: {missingKeywords.length - criticalCount - highCount}</span>
        </div>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-3"
      >
        {missingKeywords.map((item, index) => (
          <motion.div
            key={index}
            variants={itemVariants}
            whileHover={{ scale: 1.01, x: 4 }}
            className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors border border-transparent hover:border-blue-200 dark:hover:border-blue-800"
          >
            <div className="flex-shrink-0 mt-1">
              <ImportanceIcon importance={item.importance} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h4 className="font-semibold text-gray-900 dark:text-white">
                  {item.keyword}
                </h4>
                <Chip
                  label={item.importance}
                  variant={
                    item.importance === 'Critical'
                      ? 'danger'
                      : item.importance === 'High'
                      ? 'warning'
                      : 'info'
                  }
                  size="sm"
                />
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                {item.context}
              </p>
              <ImportanceBar importance={item.importance} />
            </div>
            <motion.button
              whileHover={{ scale: 1.15, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors flex-shrink-0"
            >
              <FiPlus className="text-lg" />
            </motion.button>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-6 p-4 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-700 rounded-xl"
      >
        <p className="text-sm text-blue-900 dark:text-blue-100">
          <strong>💡 Tip:</strong> Adding these keywords to your resume can significantly improve your ATS score. Focus on <strong>Critical</strong> keywords first — they have the highest impact on your ranking.
        </p>
      </motion.div>
    </motion.div>
  );
}