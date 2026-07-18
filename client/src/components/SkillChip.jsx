import React from 'react';
import { motion } from 'framer-motion';

export default function SkillChip({ 
  label, 
  variant = 'default',
  icon = null,
  onRemove = null,
  onClick = null,
  animated = true
}) {
  const variants = {
    default: 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-100 border-blue-200 dark:border-blue-800',
    success: 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100 border-green-200 dark:border-green-800',
    warning: 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-100 border-yellow-200 dark:border-yellow-800',
    danger: 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-100 border-red-200 dark:border-red-800',
    purple: 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-100 border-purple-200 dark:border-purple-800',
    pink: 'bg-pink-100 dark:bg-pink-900 text-pink-800 dark:text-pink-100 border-pink-200 dark:border-pink-800',
    indigo: 'bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-100 border-indigo-200 dark:border-indigo-800',
  };

  const content = (
    <div className={`
      inline-flex items-center gap-2 px-4 py-2 rounded-full 
      border font-medium text-sm cursor-pointer
      transition-all duration-200 hover:shadow-md
      ${variants[variant] || variants.default}
    `}>
      {icon && <span className="text-base">{icon}</span>}
      <span>{label}</span>
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-1 hover:opacity-70 transition-opacity"
        >
          ✕
        </button>
      )}
    </div>
  );

  if (animated) {
    return (
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0, opacity: 0 }}
        whileHover={{ scale: 1.05 }}
        onClick={onClick}
      >
        {content}
      </motion.div>
    );
  }

  return content;
}
