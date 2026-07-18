// src/components/ImprovementSuggestions.jsx
import React, { useState } from 'react';
import { FiAlertCircle, FiCheckCircle, FiArrowRight } from 'react-icons/fi';

export default function ImprovementSuggestions({ analysis }) {
  const { improvementSuggestions } = analysis;
  const [activeTab, setActiveTab] = useState('formatting');

  if (!improvementSuggestions) {
    return null;
  }

  const tabs = {
    formatting: { label: 'Formatting Tips', icon: '✨', data: improvementSuggestions.formattingTips },
    grammar: { label: 'Grammar', icon: '📝', data: improvementSuggestions.grammarImprovements },
    verbs: { label: 'Action Verbs', icon: '⚡', data: improvementSuggestions.weakActionVerbs },
    sections: { label: 'Sections', icon: '📋', data: improvementSuggestions.resumeSectionRecommendations }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
        Resume Improvement Guide
      </h3>

      {/* Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-6">
        {Object.entries(tabs).map(([key, { label, icon }]) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`p-3 rounded-lg font-medium transition-all ${
              activeTab === key
                ? 'bg-blue-500 text-white shadow-lg'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            <span className="mr-2">{icon}</span>
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="space-y-3">
        {activeTab === 'verbs' && improvementSuggestions.weakActionVerbs ? (
          improvementSuggestions.weakActionVerbs.map((item, index) => (
            <div
              key={index}
              className="p-4 bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-950 dark:to-orange-950 rounded-lg border border-red-200 dark:border-red-700"
            >
              <div className="flex items-start gap-3">
                <FiAlertCircle className="text-red-500 mt-1 flex-shrink-0" />
                <div className="flex-1">
                  <p className="font-medium text-gray-900 dark:text-white">
                    Weak: "{item.weak}"
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <FiArrowRight className="text-gray-400" />
                    <p className="text-green-700 dark:text-green-300 font-semibold">
                      "{item.strong}"
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : activeTab === 'grammar' && improvementSuggestions.grammarImprovements ? (
          improvementSuggestions.grammarImprovements.map((item, index) => (
            <div
              key={index}
              className="p-4 bg-yellow-50 dark:bg-yellow-950 rounded-lg border border-yellow-200 dark:border-yellow-700"
            >
              <p className="font-medium text-gray-900 dark:text-white">
                {item.issue}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {item.suggestion}
              </p>
            </div>
          ))
        ) : (
          (tabs[activeTab].data || []).map((item, index) => (
            <div
              key={index}
              className="p-4 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-700 flex items-start gap-3"
            >
              <FiCheckCircle className="text-green-600 dark:text-green-400 mt-1 flex-shrink-0" />
              <p className="text-gray-700 dark:text-gray-300">
                {typeof item === 'string' ? item : item.recommendation || item}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
