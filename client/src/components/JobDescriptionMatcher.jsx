import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiRefreshCw } from 'react-icons/fi';
import GlassCard from './GlassCard';
import AnimatedScoreCircle from './AnimatedScoreCircle';
import SkillChip from './SkillChip';

export default function JobDescriptionMatcher({ analysis = {} }) {
  const [jobDescription, setJobDescription] = useState('');
  const [matchScore, setMatchScore] = useState(null);
  const [matchedSkills, setMatchedSkills] = useState([]);
  const [missingSkills, setMissingSkills] = useState([]);

  const calculateMatch = () => {
    if (!jobDescription.trim()) {
      alert('Please enter a job description');
      return;
    }

    const jobDescLower = jobDescription.toLowerCase();
    const currentSkills = analysis.skillsAnalysis?.currentSkills || [];
    const resumeText = currentSkills.map((s) => s.skill.toLowerCase()).join(' ');

    // Extract keywords from job description
    const jobKeywords = jobDescLower.split(/[^a-z0-9+#-]+/).filter((w) => w.length > 3);

    // Find matching skills
    const matched = currentSkills.filter((skill) => jobKeywords.includes(skill.skill.toLowerCase()));

    // Find missing skills
    const missing = jobKeywords
      .filter((keyword) => !currentSkills.find((s) => s.skill.toLowerCase().includes(keyword)))
      .slice(0, 5);

    // Calculate match score
    const score = matched.length > 0 ? Math.min(100, (matched.length / jobKeywords.length) * 100) : 0;

    setMatchScore(Math.round(score));
    setMatchedSkills(matched);
    setMissingSkills(missing);
  };

  return (
    <GlassCard>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Job Description Matcher
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Paste a job description to see how well your resume matches
          </p>
        </div>

        {/* Input */}
        <div className="space-y-3">
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
            Job Description
          </label>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the job description here..."
            className="w-full p-4 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 resize-none"
            rows="6"
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={calculateMatch}
            className="flex items-center justify-center gap-2 w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl"
          >
            <FiRefreshCw />
            Calculate Match
          </motion.button>
        </div>

        {/* Results */}
        {matchScore !== null && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Match Score */}
            <div className="flex flex-col md:flex-row gap-8 items-center justify-center">
              <AnimatedScoreCircle
                score={matchScore}
                label="Job Match"
                color="from-blue-500 to-purple-600"
                size="md"
              />

              {/* Match Details */}
              <div className="flex-1 space-y-4">
                <div className="bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800/50 rounded-lg p-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Matched Skills
                  </p>
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                    {matchedSkills.length}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    Skills from your resume that match the job
                  </p>
                </div>

                <div className="bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800/50 rounded-lg p-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Gap Skills
                  </p>
                  <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
                    {missingSkills.length}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    Skills needed but not in your resume
                  </p>
                </div>
              </div>
            </div>

            {/* Matched Skills Chips */}
            {matchedSkills.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-3"
              >
                <p className="font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                  ✅ Matched Skills ({matchedSkills.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {matchedSkills.map((skill, idx) => (
                    <SkillChip
                      key={idx}
                      label={skill.skill}
                      variant="success"
                      animated={true}
                    />
                  ))}
                </div>
              </motion.div>
            )}

            {/* Missing Skills */}
            {missingSkills.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-3"
              >
                <p className="font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                  ⚠️ Skills to Learn ({missingSkills.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {missingSkills.map((skill, idx) => (
                    <SkillChip
                      key={idx}
                      label={skill}
                      variant="warning"
                      animated={true}
                    />
                  ))}
                </div>
              </motion.div>
            )}

            {/* Recommendation */}
            <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/50 rounded-lg p-4">
              <p className="font-semibold text-blue-900 dark:text-blue-200 mb-2">💡 Recommendation</p>
              <p className="text-sm text-blue-800 dark:text-blue-300">
                {matchScore >= 80
                  ? 'Excellent! Your resume is a great match for this position. You have most of the required skills.'
                  : matchScore >= 60
                  ? 'Good match! Your resume covers many key skills. Consider learning the gap skills to strengthen your application.'
                  : matchScore >= 40
                  ? 'Moderate match. Focus on acquiring the missing skills and highlighting your transferable abilities in your cover letter.'
                  : 'Limited match for now. Consider building experience in the required technologies before applying.'}
              </p>
            </div>
          </motion.div>
        )}
      </motion.div>
    </GlassCard>
  );
}
