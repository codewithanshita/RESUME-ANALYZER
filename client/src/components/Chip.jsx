// src/components/Chip.jsx
import React from 'react';
import { FiX } from 'react-icons/fi';
import clsx from 'clsx';

export default function Chip({
  label,
  variant = 'default',
  onRemove = null,
  icon = null,
  size = 'md',
  className = ''
}) {
  const variants = {
    default: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100',
    success: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100',
    warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100',
    danger: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100',
    info: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100'
  };

  const sizes = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base'
  };

  return (
    <div
      className={clsx(
        'inline-flex items-center gap-2 rounded-full font-medium',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {icon && <span className="text-lg">{icon}</span>}
      <span>{label}</span>
      {onRemove && (
        <button
          onClick={onRemove}
          className="ml-1 hover:opacity-70 transition-opacity"
          aria-label="Remove"
        >
          <FiX size={14} />
        </button>
      )}
    </div>
  );
}
