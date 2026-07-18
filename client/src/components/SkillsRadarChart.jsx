import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
  Legend
} from 'recharts';
import { motion } from 'framer-motion';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
        <p className="text-sm font-semibold text-gray-900 dark:text-white">
          {payload[0].payload.subject}
        </p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm" style={{ color: entry.color }}>
            {entry.name}: {entry.value}%
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function SkillsRadarChart({ analysis }) {
  const { skillsAnalysis, atsAnalysis } = analysis;

  if (!skillsAnalysis) return null;

  // Build radar data from skills analysis
  const currentSkills = skillsAnalysis.currentSkills || [];
  const missingSkills = skillsAnalysis.missingSkills || [];

  // Create categories for radar
  const categories = [
    { subject: 'ATS Score', value: atsAnalysis?.atsScore || 0 },
    { subject: 'Job Match', value: atsAnalysis?.jobMatchPercentage || 0 },
    { subject: 'Resume Strength', value: atsAnalysis?.resumeStrengthPercentage || 0 },
    { subject: 'Keywords', value: atsAnalysis?.keywordOptimizationPercentage || 0 }
  ];

  // Add skill-based categories
  const skillCategories = [
    { subject: 'Current Skills', value: Math.min(currentSkills.length * 10, 100) },
    { subject: 'Skill Coverage', value: Math.max(100 - missingSkills.length * 10, 10) },
    { subject: 'Readiness', value: atsAnalysis?.resumeStrengthPercentage || 50 }
  ];

  const allData = [...categories, ...skillCategories];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
    >
      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 text-center">
        📊 Skills & Performance Radar
      </h3>
      <ResponsiveContainer width="100%" height={350}>
        <RadarChart data={allData} cx="50%" cy="50%" outerRadius="70%">
          <PolarGrid
            stroke="#e5e7eb"
            strokeDasharray="3 3"
          />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fill: '#6b7280', fontSize: 12 }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 100]}
            tick={{ fill: '#9ca3af', fontSize: 10 }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: 12, paddingTop: 10 }}
          />
          <Radar
            name="Your Score"
            dataKey="value"
            stroke="#3b82f6"
            fill="#3b82f6"
            fillOpacity={0.3}
            strokeWidth={2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </motion.div>
  );
}