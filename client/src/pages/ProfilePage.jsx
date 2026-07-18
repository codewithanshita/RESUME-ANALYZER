import React from 'react';
import { motion } from 'framer-motion';
import ResumeSummaryCard from '../components/ResumeSummaryCard';
import GlassCard from '../components/GlassCard';

export default function ProfilePage({ analysis = {} }) {
  if (!analysis || !analysis.profileSummary) {
    return (
      <GlassCard>
        <p className="text-center text-gray-600 dark:text-gray-400">
          No profile data available
        </p>
      </GlassCard>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Main Summary */}
      <ResumeSummaryCard analysis={analysis} />

      {/* Detailed Insights */}
      <GlassCard>
        <motion.div variants={itemVariants} className="space-y-6">
          {/* About Section */}
          <div className="space-y-3">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">About</h3>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              {analysis.profileSummary?.professionalSummary}
            </p>
          </div>

          <hr className="border-gray-200 dark:border-gray-700" />

          {/* Key Insights */}
          <div className="space-y-3">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Key Insights</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Experience */}
              <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800/30">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                  Experience Level
                </p>
                <p className="text-xl font-bold text-blue-600 dark:text-blue-400">
                  {analysis.profileSummary?.experienceLevel}
                </p>
              </div>

              {/* Domain */}
              <div className="bg-purple-50 dark:bg-purple-950/20 p-4 rounded-lg border border-purple-200 dark:border-purple-800/30">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                  Career Domain
                </p>
                <p className="text-xl font-bold text-purple-600 dark:text-purple-400 truncate">
                  {analysis.profileSummary?.careerDomain}
                </p>
              </div>

              {/* Rating */}
              <div className="bg-green-50 dark:bg-green-950/20 p-4 rounded-lg border border-green-200 dark:border-green-800/30">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                  Resume Rating
                </p>
                <p className="text-xl font-bold text-green-600 dark:text-green-400">
                  {analysis.profileSummary?.overallRating}/10
                </p>
              </div>

              {/* ATS Score */}
              <div className="bg-orange-50 dark:bg-orange-950/20 p-4 rounded-lg border border-orange-200 dark:border-orange-800/30">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                  ATS Compatibility
                </p>
                <p className="text-xl font-bold text-orange-600 dark:text-orange-400">
                  {analysis.atsAnalysis?.atsScore || 0}%
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </GlassCard>
    </motion.div>
  );
}
