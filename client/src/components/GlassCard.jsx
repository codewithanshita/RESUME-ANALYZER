import React from 'react';
import { motion } from 'framer-motion';

export default function GlassCard({ children, className = '', animated = true }) {
  const baseClasses = `
    backdrop-blur-md bg-white/10 dark:bg-gray-800/20 
    border border-white/20 dark:border-gray-700/30 
    rounded-2xl p-6 
    shadow-lg hover:shadow-xl 
    transition-all duration-300
    dark:text-white
  `;

  const content = <div className={`${baseClasses} ${className}`}>{children}</div>;

  if (animated) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {content}
      </motion.div>
    );
  }

  return content;
}
