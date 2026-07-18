import React from 'react';
import { motion } from 'framer-motion';
import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi';
import GlassCard from './GlassCard';
import SkillChip from './SkillChip';

export default function EnhancedSkillsAnalysis({ analysis = {} }) {
  if (!analysis || !analysis.skillsAnalysis) {
    return null;
  }

  const { skillsAnalysis } = analysis;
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

  const getSkillVariant = (proficiency) => {
    switch (proficiency) {
      case 'Beginner':
        return 'default';
      case 'Intermediate':
        return 'warning';
      case 'Advanced':
        return 'success';
      case 'Expert':
        return 'purple';
      default:
        return 'default';
    }
  };

  const getPriorityIcon = (priority) => {
    if (priority <= 1) return '🔴';
    if (priority <= 2) return '🟠';
    return '🟡';
  };

  return (
    <div className="space-y-6">
      {/* Current Skills */}
      <GlassCard>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-4"
        >
          <motion.div variants={itemVariants}>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
              <FiTrendingUp className="text-green-500" />
              Current Skills
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Skills you already have ({skillsAnalysis.currentSkills?.length || 0})
            </p>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {skillsAnalysis.currentSkills?.map((skill, idx) => (
              <motion.div
                key={idx}
                variants={itemVariants}
                className="bg-white/50 dark:bg-gray-900/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {skill.skill}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {skill.yearsOfExperience} {skill.yearsOfExperience === 1 ? 'year' : 'years'} experience
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    getSkillVariant(skill.proficiency) === 'default'
                      ? 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-100'
                      : getSkillVariant(skill.proficiency) === 'warning'
                      ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-100'
                      : getSkillVariant(skill.proficiency) === 'success'
                      ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100'
                      : 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-100'
                  }`}>
                    {skill.proficiency}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: skill.proficiency === 'Expert' ? '100%' : 
                             skill.proficiency === 'Advanced' ? '75%' :
                             skill.proficiency === 'Intermediate' ? '50%' : '25%'
                    }}
                    transition={{ duration: 0.8 }}
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                  />
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </GlassCard>

      {/* Missing Skills */}
      {skillsAnalysis.missingSkills?.length > 0 && (
        <GlassCard>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            <motion.div variants={itemVariants}>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
                <FiTrendingDown className="text-red-500" />
                Missing Skills
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Critical skills to acquire ({skillsAnalysis.missingSkills?.length || 0})
              </p>
            </motion.div>

            <motion.div variants={itemVariants} className="space-y-3">
              {skillsAnalysis.missingSkills?.map((skill, idx) => (
                <motion.div
                  key={idx}
                  variants={itemVariants}
                  className={`p-4 rounded-lg border-l-4 ${
                    skill.importance === 'Critical'
                      ? 'bg-red-50 dark:bg-red-950 border-red-500'
                      : skill.importance === 'High'
                      ? 'bg-orange-50 dark:bg-orange-950 border-orange-500'
                      : 'bg-yellow-50 dark:bg-yellow-950 border-yellow-500'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {skill.skill}
                      </p>
                      <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                        {skill.reason}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ml-2 ${
                      skill.importance === 'Critical'
                        ? 'bg-red-200 dark:bg-red-800 text-red-800 dark:text-red-200'
                        : skill.importance === 'High'
                        ? 'bg-orange-200 dark:bg-orange-800 text-orange-800 dark:text-orange-200'
                        : 'bg-yellow-200 dark:bg-yellow-800 text-yellow-800 dark:text-yellow-200'
                    }`}>
                      {skill.importance}
                    </span>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </GlassCard>
      )}

      {/* Recommended Skills */}
      {skillsAnalysis.recommendedSkills?.length > 0 && (
        <GlassCard>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            <motion.div variants={itemVariants}>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
                ⭐ Recommended Skills
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Skills to learn for career growth ({skillsAnalysis.recommendedSkills?.length || 0})
              </p>
            </motion.div>

            <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {skillsAnalysis.recommendedSkills?.map((skill, idx) => (
                <motion.div
                  key={idx}
                  variants={itemVariants}
                  className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/30 dark:to-pink-900/30 rounded-lg p-4 border border-purple-200 dark:border-purple-800/50"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {skill.skill}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {skill.timeToLearn}
                      </p>
                    </div>
                    <span className="text-2xl">{getPriorityIcon(skill.priority)}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">
                      Priority
                    </span>
                    <div className="flex gap-1">
                      {[1, 2, 3].map((p) => (
                        <div
                          key={p}
                          className={`h-2 w-2 rounded-full ${
                            p <= skill.priority
                              ? 'bg-purple-600 dark:bg-purple-400'
                              : 'bg-gray-300 dark:bg-gray-700'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </GlassCard>
      )}
    </div>
  );
}
