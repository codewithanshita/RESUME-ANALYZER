// src/components/ProjectRecommendations.jsx
import React, { useState } from 'react';
import { FiFolder, FiCode, FiGithub } from 'react-icons/fi';
import Chip from './Chip';

export default function ProjectRecommendations({ analysis }) {
  const { projectRecommendations } = analysis;
  const [selectedCategory, setSelectedCategory] = useState('beginnerProjects');

  if (!projectRecommendations) {
    return null;
  }

  const categories = {
    beginnerProjects: {
      label: 'Beginner Projects',
      icon: '🚀',
      color: 'blue',
      projects: projectRecommendations.beginnerProjects || []
    },
    intermediateProjects: {
      label: 'Intermediate Projects',
      icon: '📈',
      color: 'purple',
      projects: projectRecommendations.intermediateProjects || []
    },
    advancedProjects: {
      label: 'Advanced Projects',
      icon: '⭐',
      color: 'red',
      projects: projectRecommendations.advancedProjects || []
    }
  };

  const currentCategory = categories[selectedCategory];

  return (
    <div className="space-y-6">
      {/* Category Selector */}
      <div className="flex gap-3 flex-wrap">
        {Object.entries(categories).map(([key, { label, icon }]) => (
          <button
            key={key}
            onClick={() => setSelectedCategory(key)}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              selectedCategory === key
                ? 'bg-blue-500 text-white shadow-lg'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            <span className="mr-2">{icon}</span>
            {label}
          </button>
        ))}
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {currentCategory.projects.map((project, index) => (
          <div
            key={index}
            className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-shadow"
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
                  <FiFolder className="text-blue-600 dark:text-blue-300 text-lg" />
                </div>
                <h4 className="font-bold text-gray-900 dark:text-white">
                  {project.name}
                </h4>
              </div>
            </div>

            {/* Description */}
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              {project.description}
            </p>

            {/* Tech Stack */}
            <div className="mb-3">
              <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase mb-2">
                Tech Stack
              </p>
              <div className="flex flex-wrap gap-2">
                {(project.technologies || []).map((tech, idx) => (
                  <Chip key={idx} label={tech} variant="info" size="sm" />
                ))}
              </div>
            </div>

            {/* Duration & Value */}
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="bg-gray-50 dark:bg-gray-700 rounded p-2">
                <p className="text-gray-600 dark:text-gray-400">Duration</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {project.duration}
                </p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 rounded p-2">
                <p className="text-gray-600 dark:text-gray-400">Portfolio Value</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {project.portfolio_value}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 rounded-xl p-6 border border-blue-200 dark:border-blue-700">
        <div className="flex items-center gap-3 mb-3">
          <FiCode className="text-blue-600 dark:text-blue-300 text-2xl" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            Ready to Build?
          </h3>
        </div>
        <p className="text-gray-700 dark:text-gray-300 mb-3">
          These projects will strengthen your portfolio and make you more competitive in the job market. Start with beginner projects and gradually move to advanced ones.
        </p>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center gap-2">
            <FiGithub />
            View on GitHub
          </button>
        </div>
      </div>
    </div>
  );
}
