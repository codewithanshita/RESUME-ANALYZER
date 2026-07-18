// src/components/LearningRoadmap.jsx
import React from 'react';
import { FiCheckCircle, FiTarget, FiBook } from 'react-icons/fi';

export default function LearningRoadmap({ analysis }) {
  const { learningRoadmap } = analysis;

  if (!learningRoadmap) {
    return null;
  }

  const months = [
    { key: 'month1', label: 'Month 1' },
    { key: 'month2', label: 'Month 2' },
    { key: 'month3', label: 'Month 3' }
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
        <FiTarget className="text-blue-500" />
        3-Month Learning Roadmap
      </h3>

      <div className="space-y-6">
        {months.map(({ key, label }, index) => {
          const monthData = learningRoadmap[key];
          if (!monthData) return null;

          return (
            <div
              key={key}
              className="relative pl-8 pb-8 border-l-2 border-blue-300 dark:border-blue-600 last:border-l-0 last:pb-0"
            >
              <div className="absolute -left-4 w-6 h-6 rounded-full bg-blue-500 border-4 border-white dark:border-gray-800" />

              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 rounded-lg p-4 border border-blue-200 dark:border-blue-700">
                <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                  {label}: {monthData.focus}
                </h4>

                {/* Skills */}
                <div className="mb-4">
                  <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                    <FiCheckCircle className="text-green-500" />
                    Skills to Learn
                  </p>
                  <ul className="space-y-1 pl-6">
                    {monthData.skills?.map((skill, idx) => (
                      <li
                        key={idx}
                        className="text-sm text-gray-600 dark:text-gray-400 list-disc"
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Resources */}
                <div>
                  <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                    <FiBook className="text-purple-500" />
                    Recommended Resources
                  </p>
                  <ul className="space-y-1 pl-6">
                    {monthData.resources?.map((resource, idx) => (
                      <li
                        key={idx}
                        className="text-sm text-gray-600 dark:text-gray-400 list-disc"
                      >
                        {resource}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-700 rounded-lg">
        <p className="text-sm text-blue-900 dark:text-blue-100">
          <strong>💡 Tip:</strong> Follow this roadmap consistently. Dedicate 1-2 hours daily to learning and practice for best results. Build projects to reinforce your skills.
        </p>
      </div>
    </div>
  );
}
