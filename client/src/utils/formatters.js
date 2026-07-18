// src/utils/formatters.js
export const getScoreColor = (score) => {
  if (score >= 80) return 'from-green-500 to-emerald-600';
  if (score >= 60) return 'from-yellow-500 to-amber-600';
  if (score >= 40) return 'from-orange-500 to-red-600';
  return 'from-red-500 to-red-600';
};

export const getScoreBgColor = (score) => {
  if (score >= 80) return 'bg-green-50 dark:bg-green-950';
  if (score >= 60) return 'bg-yellow-50 dark:bg-yellow-950';
  if (score >= 40) return 'bg-orange-50 dark:bg-orange-950';
  return 'bg-red-50 dark:bg-red-950';
};

export const getScoreLabel = (score) => {
  if (score >= 90) return 'Exceptional';
  if (score >= 80) return 'Excellent';
  if (score >= 70) return 'Very Good';
  if (score >= 60) return 'Good';
  if (score >= 50) return 'Fair';
  return 'Needs Improvement';
};

export const getScoreTextColor = (score) => {
  if (score >= 80) return 'text-green-600 dark:text-green-400';
  if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
  return 'text-red-600 dark:text-red-400';
};

export const formatSalary = (salary) => {
  if (!salary) return 'N/A';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0
  }).format(salary);
};

export const getSkillLevel = (skill) => {
  const levels = {
    'Beginner': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100',
    'Intermediate': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100',
    'Advanced': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100',
    'Expert': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100'
  };
  return levels[skill] || levels['Beginner'];
};

export const getImportanceColor = (importance) => {
  const colors = {
    'Critical': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100',
    'High': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-100',
    'Medium': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100',
    'Low': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100'
  };
  return colors[importance] || colors['Medium'];
};
