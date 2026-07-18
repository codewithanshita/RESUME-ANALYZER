// src/components/ProfileSummary.jsx
import React from 'react';
import { FiBriefcase, FiUser, FiTarget, FiStar } from 'react-icons/fi';

export default function ProfileSummary({ analysis }) {
  const { profileSummary } = analysis;

  return (
    <div className="bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-950 dark:to-indigo-900 rounded-2xl p-8 shadow-lg border border-purple-200 dark:border-purple-700">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        Candidate Profile
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Name */}
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900">
            <FiUser className="text-blue-600 dark:text-blue-300 text-xl" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
              Candidate Name
            </p>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              {profileSummary.candidateName}
            </p>
          </div>
        </div>

        {/* Experience Level */}
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900">
            <FiBriefcase className="text-green-600 dark:text-green-300 text-xl" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
              Experience Level
            </p>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              {profileSummary.experienceLevel}
            </p>
          </div>
        </div>

        {/* Career Domain */}
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-900">
            <FiTarget className="text-purple-600 dark:text-purple-300 text-xl" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
              Career Domain
            </p>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              {profileSummary.careerDomain}
            </p>
          </div>
        </div>

        {/* Overall Rating */}
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-lg bg-yellow-100 dark:bg-yellow-900">
            <FiStar className="text-yellow-600 dark:text-yellow-300 text-xl" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
              Overall Rating
            </p>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              {profileSummary.overallRating}/10
            </p>
          </div>
        </div>
      </div>

      {/* Professional Summary */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4">
        <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase mb-2">
          Professional Summary
        </p>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
          {profileSummary.professionalSummary}
        </p>
      </div>
    </div>
  );
}
