// src/components/CareerCoachSection.jsx
import React from 'react';
import Chip from './Chip';
import { FiBriefcase, FiTrendingUp, FiStar, FiAlertCircle } from 'react-icons/fi';
import { formatSalary } from '../utils/formatters';

export default function CareerCoachSection({ analysis }) {
  const { careerCoach } = analysis;

  if (!careerCoach) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Suitable Job Roles */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <FiBriefcase className="text-blue-500" />
          Suitable Job Roles
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {careerCoach.suitableJobRoles?.map((role, index) => (
            <div
              key={index}
              className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-800 rounded-lg border border-blue-200 dark:border-blue-700"
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-gray-900 dark:text-white">
                  {role.role}
                </h4>
                <span className="text-xl font-bold text-blue-600 dark:text-blue-300">
                  {role.matchPercentage}%
                </span>
              </div>
              <div className="w-full bg-blue-200 dark:bg-blue-700 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${role.matchPercentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Salary Range */}
      {careerCoach.expectedSalaryRange && (
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900 dark:to-emerald-900 rounded-2xl p-6 shadow-lg border border-green-200 dark:border-green-700">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <FiTrendingUp className="text-green-600" />
            Expected Salary Range
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Minimum
              </p>
              <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                {formatSalary(careerCoach.expectedSalaryRange.min)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Maximum
              </p>
              <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                {formatSalary(careerCoach.expectedSalaryRange.max)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Confidence
              </p>
              <p className="text-xl font-bold text-green-700 dark:text-green-300">
                {careerCoach.expectedSalaryRange.confidence}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <FiStar className="text-yellow-500" />
            Strengths
          </h3>
          <ul className="space-y-2">
            {careerCoach.strengths?.map((strength, index) => (
              <li
                key={index}
                className="flex items-start gap-3 text-gray-700 dark:text-gray-300"
              >
                <span className="text-yellow-500 mt-1">✓</span>
                {strength}
              </li>
            ))}
          </ul>
        </div>

        {/* Weaknesses */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <FiAlertCircle className="text-red-500" />
            Areas to Improve
          </h3>
          <ul className="space-y-2">
            {careerCoach.weaknesses?.map((weakness, index) => (
              <li
                key={index}
                className="flex items-start gap-3 text-gray-700 dark:text-gray-300"
              >
                <span className="text-red-500">⚠</span>
                {weakness}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Career Advice */}
      {careerCoach.advice && (
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900 dark:to-pink-900 rounded-2xl p-6 shadow-lg border border-purple-200 dark:border-purple-700">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
            🎯 Career Advice
          </h3>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
            {careerCoach.advice}
          </p>
        </div>
      )}
    </div>
  );
}
