import React from 'react';
import { motion } from 'framer-motion';
import ExportSection from '../components/ExportSection';
import JobDescriptionMatcher from '../components/JobDescriptionMatcher';

export default function ToolsPage({ analysis = {} }) {
  if (!analysis) {
    return (
      <div className="text-center text-gray-600 dark:text-gray-400">
        No analysis data available
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <JobDescriptionMatcher analysis={analysis} />
      <ExportSection analysis={analysis} />
    </motion.div>
  );
}
