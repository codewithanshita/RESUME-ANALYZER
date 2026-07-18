import React from 'react';
import { motion } from 'framer-motion';
import { FiCopy, FiCheck } from 'react-icons/fi';

export default function ComparisonChart({ resumes = [] }) {
  const [copiedIndex, setCopiedIndex] = React.useState(null);

  if (!resumes || resumes.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No resumes to compare
      </div>
    );
  }

  const metrics = ['atsScore', 'jobMatchPercentage', 'resumeStrengthPercentage'];
  const maxScore = 100;

  const copyToClipboard = (index, text) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Comparison Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-300 dark:border-gray-600">
              <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">
                Metric
              </th>
              {resumes.map((resume, idx) => (
                <th
                  key={idx}
                  className="text-center py-3 px-4 font-semibold text-gray-700 dark:text-gray-300"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate">{resume.fileName}</span>
                    <button
                      onClick={() => copyToClipboard(idx, resume.fileName)}
                      className="hover:text-blue-600 transition-colors"
                    >
                      {copiedIndex === idx ? (
                        <FiCheck className="text-green-500" />
                      ) : (
                        <FiCopy className="text-gray-400" />
                      )}
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {metrics.map((metric, metricIdx) => (
              <motion.tr
                key={metricIdx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: metricIdx * 0.1 }}
                className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors"
              >
                <td className="py-3 px-4 font-medium text-gray-700 dark:text-gray-300">
                  {metric === 'atsScore' && 'ATS Score'}
                  {metric === 'jobMatchPercentage' && 'Job Match %'}
                  {metric === 'resumeStrengthPercentage' && 'Resume Strength %'}
                </td>
                {resumes.map((resume, resumeIdx) => {
                  const value = resume.analysis?.atsAnalysis?.[metric] || 0;
                  const percentage = (value / maxScore) * 100;

                  return (
                    <td key={resumeIdx} className="py-3 px-4 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <div className="relative w-24 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            transition={{ duration: 1, delay: 0.2 }}
                            className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                          />
                        </div>
                        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                          {value}
                        </span>
                      </div>
                    </td>
                  );
                })}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Skills Comparison */}
      {resumes.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
            Skills Comparison
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {resumes.map((resume, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800/30"
              >
                <p className="font-semibold text-gray-800 dark:text-white mb-3 truncate">
                  {resume.fileName}
                </p>
                <div className="space-y-2">
                  <div>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">
                      Current Skills ({resume.analysis?.skillsAnalysis?.currentSkills?.length || 0})
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {resume.analysis?.skillsAnalysis?.currentSkills?.slice(0, 3).map((skill, i) => (
                        <span
                          key={i}
                          className="text-xs bg-green-200 dark:bg-green-800 text-green-800 dark:text-green-200 px-2 py-1 rounded"
                        >
                          {skill.skill}
                        </span>
                      ))}
                      {resume.analysis?.skillsAnalysis?.currentSkills?.length > 3 && (
                        <span className="text-xs text-gray-500">
                          +{resume.analysis?.skillsAnalysis?.currentSkills?.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
