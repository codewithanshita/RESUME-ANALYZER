import React from 'react';
import { motion } from 'framer-motion';
import EnhancedSkillsAnalysis from '../components/EnhancedSkillsAnalysis';

export default function SkillsPage({ analysis = {} }) {
  if (!analysis || !analysis.skillsAnalysis) {
    return (
      <div className="text-center text-gray-600 dark:text-gray-400">
        No skills data available
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ staggerChildren: 0.1 }}
    >
      <EnhancedSkillsAnalysis analysis={analysis} />
    </motion.div>
  );
}
