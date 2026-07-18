import React from 'react';
import ScoreCircle from './ScoreCircle';
import ProgressBar from './ProgressBar';
import { FiTrendingUp, FiTarget, FiZap, FiKey } from 'react-icons/fi';
import { motion } from 'framer-motion';
import SkillsRadarChart from './SkillsRadarChart';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 200, damping: 20 }
  }
};

const MetricCard = ({ icon, label, value, color, delay }) => (
  <motion.div
    variants={itemVariants}
    whileHover={{ scale: 1.03, y: -2 }}
    className={`flex items-center gap-4 p-4 rounded-xl border transition-shadow hover:shadow-lg ${color}`}
  >
    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl flex-shrink-0">
      {icon}
    </div>
    <div className="flex-1">
      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{label}</p>
      <motion.p
        className="text-2xl font-bold text-gray-900 dark:text-white"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: delay + 0.3 }}
      >
        {value}
      </motion.p>
    </div>
  </motion.div>
);

export default function ATSScoreDashboard({ analysis }) {
  const { atsAnalysis } = analysis;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Metric cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={<FiTarget />}
          label="ATS Score"
          value={`${atsAnalysis.atsScore}/100`}
          color="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800"
          delay={0}
        />
        <MetricCard
          icon={<FiTrendingUp />}
          label="Job Match"
          value={`${atsAnalysis.jobMatchPercentage}%`}
          color="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800"
          delay={0.1}
        />
        <MetricCard
          icon={<FiZap />}
          label="Resume Strength"
          value={`${atsAnalysis.resumeStrengthPercentage}%`}
          color="bg-purple-50 dark:bg-purple-950 border-purple-200 dark:border-purple-800"
          delay={0.2}
        />
        <MetricCard
          icon={<FiKey />}
          label="Keyword Score"
          value={`${atsAnalysis.keywordOptimizationPercentage}%`}
          color="bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800"
          delay={0.3}
        />
      </div>

      {/* Main Score + Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          variants={itemVariants}
          className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 rounded-2xl p-8 shadow-lg border border-blue-200 dark:border-blue-800"
        >
          <h3 className="text-gray-700 dark:text-gray-300 text-sm font-semibold mb-4 uppercase tracking-wide text-center">
            ATS Compatibility Score
          </h3>
          <ScoreCircle score={atsAnalysis.atsScore} size="lg" />
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-center mt-4 text-gray-600 dark:text-gray-400 text-sm"
          >
            {atsAnalysis.analysis}
          </motion.p>
        </motion.div>

        {/* Radar Chart */}
        <SkillsRadarChart analysis={analysis} />
      </div>

      {/* Score Breakdown */}
      <motion.div
        variants={itemVariants}
        className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
      >
        <h4 className="font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2 text-lg">
          <FiTrendingUp className="text-blue-500" />
          Score Breakdown
        </h4>
        <div className="space-y-5">
          <ProgressBar
            value={atsAnalysis.jobMatchPercentage}
            label="Job Match"
            showLabel={true}
          />
          <ProgressBar
            value={atsAnalysis.resumeStrengthPercentage}
            label="Resume Strength"
            showLabel={true}
          />
          <ProgressBar
            value={atsAnalysis.keywordOptimizationPercentage}
            label="Keyword Optimization"
            showLabel={true}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}