// src/components/JobRecommendations.jsx
import React from 'react';
import ProgressBar from './ProgressBar';
import Chip from './Chip';
import { FiBriefcase } from 'react-icons/fi';

export default function JobRecommendations({ analysis }) {
  const { jobRecommendations } = analysis;

  if (!jobRecommendations || jobRecommendations.length === 0) {
    return null;
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
        <FiBriefcase className="text-blue-500" />
        Recommended Job Roles
      </h3>

      <div className="space-y-4">
        {jobRecommendations.map((job, index) => (
          <div
            key={index}
            className="p-5 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded-xl border border-gray-200 dark:border-gray-600 hover:shadow-lg transition-shadow"
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <h4 className="text-lg font-bold text-gray-900 dark:text-white">
                {job.jobRole}
              </h4>
              <Chip
                label={`${job.matchPercentage}% Match`}
                variant={
                  job.matchPercentage >= 80
                    ? 'success'
                    : job.matchPercentage >= 60
                    ? 'warning'
                    : 'info'
                }
                size="sm"
              />
            </div>

            {/* Match Progress */}
            <div className="mb-4">
              <ProgressBar
                value={job.matchPercentage}
                label="Match Percentage"
                showLabel={false}
              />
            </div>

            {/* Skills */}
            {job.keyStrengths && (
              <div className="mb-3">
                <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase mb-2">
                  Your Strengths
                </p>
                <div className="flex flex-wrap gap-2">
                  {job.keyStrengths.map((strength, idx) => (
                    <Chip
                      key={idx}
                      label={strength}
                      variant="success"
                      size="sm"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Skills Needed */}
            {job.skillsNeeded && (
              <div className="mb-3">
                <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase mb-2">
                  Skills to Develop
                </p>
                <div className="flex flex-wrap gap-2">
                  {job.skillsNeeded.map((skill, idx) => (
                    <Chip
                      key={idx}
                      label={skill}
                      variant="warning"
                      size="sm"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Salary */}
            {job.salaryRange && (
              <div className="pt-3 border-t border-gray-300 dark:border-gray-600">
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  💰 {job.salaryRange} per year
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-700 rounded-lg">
        <p className="text-sm text-green-900 dark:text-green-100">
          <strong>🎯 Strategy:</strong> Focus first on roles with the highest match percentage. Develop missing skills in parallel to expand your job prospects.
        </p>
      </div>
    </div>
  );
}
