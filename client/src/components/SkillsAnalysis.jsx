import React, { useState } from 'react';
import Chip from './Chip';
import { FiChevronDown } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const chipVariants = {
  hidden: { opacity: 0, scale: 0.8, y: 10 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 300, damping: 20 }
  }
};

export default function SkillsAnalysis({ analysis }) {
  const { skillsAnalysis } = analysis;
  const [expandedSection, setExpandedSection] = useState('current');

  if (!skillsAnalysis) {
    return null;
  }

  const SkillCard = ({ title, skills, variant, icon }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden border border-gray-200 dark:border-gray-700"
    >
      <button
        onClick={() =>
          setExpandedSection(expandedSection === variant ? null : variant)
        }
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">{icon}</span>
          <div className="text-left">
            <h4 className="font-semibold text-gray-900 dark:text-white">
              {title}
            </h4>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {skills.length} skills
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400">
            {skills.length}
          </span>
          <motion.div
            animate={{ rotate: expandedSection === variant ? 180 : 0 }}
            transition={{ duration: 0.3 }}
          >
            <FiChevronDown />
          </motion.div>
        </div>
      </button>

      <AnimatePresence>
        {expandedSection === variant && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="flex flex-wrap gap-2"
              >
                {skills.map((skill, index) => (
                  <motion.div key={index} variants={chipVariants}>
                    <Chip
                      label={
                        typeof skill === 'string'
                          ? skill
                          : `${skill.skill} (${skill.proficiency})`
                      }
                      variant={
                        variant === 'current'
                          ? 'success'
                          : variant === 'missing'
                          ? 'danger'
                          : 'info'
                      }
                    />
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );

  return (
    <div className="space-y-4">
      <SkillCard
        title="Current Skills"
        skills={skillsAnalysis.currentSkills || []}
        variant="current"
        icon="💪"
      />
      <SkillCard
        title="Missing Skills"
        skills={skillsAnalysis.missingSkills || []}
        variant="missing"
        icon="📌"
      />
      <SkillCard
        title="Recommended Skills"
        skills={skillsAnalysis.recommendedSkills || []}
        variant="recommended"
        icon="🎯"
      />
    </div>
  );
}