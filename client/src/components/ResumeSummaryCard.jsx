import React from 'react';
import { motion } from 'framer-motion';
import { FiMail, FiMapPin, FiPhone } from 'react-icons/fi';
import GlassCard from './GlassCard';
import AnimatedScoreCircle from './AnimatedScoreCircle';

export default function ResumeSummaryCard({ analysis = {} }) {
  if (!analysis || !analysis.profileSummary) {
    return null;
  }

  const { profileSummary, atsAnalysis } = analysis;
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  const getExperienceBadgeColor = (level) => {
    switch (level) {
      case 'Beginner':
        return 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-100';
      case 'Intermediate':
        return 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-100';
      case 'Senior':
        return 'bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-100';
      case 'Expert':
        return 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100';
      default:
        return 'bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-100';
    }
  };

  return (
    <GlassCard>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        {/* Header with scores */}
        <motion.div variants={itemVariants} className="flex flex-col md:flex-row gap-6 items-start">
          <div className="flex-1">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {profileSummary.candidateName}
            </h2>
            <p className="text-lg text-blue-600 dark:text-blue-400 font-semibold mb-4">
              {profileSummary.careerDomain}
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
              {profileSummary.professionalSummary}
            </p>

            {/* Experience Level Badge */}
            <div className="flex items-center gap-3 flex-wrap">
              <span
                className={`px-4 py-2 rounded-full font-semibold text-sm ${getExperienceBadgeColor(
                  profileSummary.experienceLevel
                )}`}
              >
                {profileSummary.experienceLevel} Level
              </span>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">Resume Rating:</span>
                <span className="text-lg font-bold text-yellow-500">
                  {'⭐'.repeat(Math.round(profileSummary.overallRating / 2))}
                </span>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {profileSummary.overallRating}/10
                </span>
              </div>
            </div>
          </div>

          {/* Score Circle */}
          <motion.div variants={itemVariants} className="flex-shrink-0">
            <AnimatedScoreCircle
              score={atsAnalysis?.atsScore || 0}
              label="ATS Score"
              color="from-blue-500 to-purple-600"
              size="md"
            />
          </motion.div>
        </motion.div>

        {/* Quick Stats */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 dark:from-blue-500/20 dark:to-purple-500/20 rounded-lg p-4 border border-blue-200/50 dark:border-blue-800/50">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Job Match</p>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {atsAnalysis?.jobMatchPercentage || 0}%
            </p>
          </div>
          <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 dark:from-green-500/20 dark:to-emerald-500/20 rounded-lg p-4 border border-green-200/50 dark:border-green-800/50">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Resume Strength</p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {atsAnalysis?.resumeStrengthPercentage || 0}%
            </p>
          </div>
          <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 dark:from-purple-500/20 dark:to-pink-500/20 rounded-lg p-4 border border-purple-200/50 dark:border-purple-800/50">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Keywords</p>
            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {atsAnalysis?.keywordOptimizationPercentage || 0}%
            </p>
          </div>
          <div className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 dark:from-yellow-500/20 dark:to-orange-500/20 rounded-lg p-4 border border-yellow-200/50 dark:border-yellow-800/50">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Optimization</p>
            <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {Math.round(
                ((atsAnalysis?.jobMatchPercentage || 0) +
                  (atsAnalysis?.resumeStrengthPercentage || 0) +
                  (atsAnalysis?.keywordOptimizationPercentage || 0)) /
                  3
              )}%
            </p>
          </div>
        </motion.div>

        {/* Contact Info */}
        <motion.div variants={itemVariants} className="pt-4 border-t border-gray-200 dark:border-gray-700">
          <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-3">
            Quick Contact
          </p>
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <FiMail className="text-blue-500" />
              <span>contact@example.com</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <FiPhone className="text-green-500" />
              <span>+1 (555) 000-0000</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <FiMapPin className="text-red-500" />
              <span>San Francisco, CA</span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </GlassCard>
  );
}
