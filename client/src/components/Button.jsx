import React from 'react';

const variantClasses = {
  primary:
    'text-white bg-gradient-to-r from-primary-600 via-primary-600 to-accent-600 hover:from-primary-600 hover:to-accent-600 shadow-brand',
  secondary: 'text-white bg-secondary hover:bg-sky-600',
  outline: 'text-primary-700 border border-primary-600 bg-transparent hover:bg-primary-50',
  danger: 'text-white bg-red-600 hover:bg-red-700',
  ghost: 'text-primary-700 hover:bg-primary-50',
};

const sizeClasses = {
  sm: 'px-3 py-1.5 text-sm rounded-md',
  md: 'px-4 py-2 rounded-lg',
  lg: 'px-5 py-3 text-base rounded-xl',
};

export default function Button({
  children,
  className = '',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  ...props
}) {
  const isDisabled = disabled || loading;
  const base =
    'inline-flex items-center justify-center font-medium transition focus-visible:outline-none focus-visible:ring-2 ring-offset-2 ring-primary-500 disabled:opacity-60 disabled:cursor-not-allowed';
  const v = variantClasses[variant] || variantClasses.primary;
  const s = sizeClasses[size] || sizeClasses.md;
  const contentColorClass = v.includes('text-white') ? 'text-white' : 'text-primary-600';

  return (
    <button
      className={[base, v, s, loading ? 'cursor-wait' : '', className].join(' ').trim()}
      disabled={isDisabled}
      {...props}
    >
      {loading ? (
        <>
          <svg
            className={`mr-2 h-4 w-4 animate-spin ${contentColorClass}`}
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle className="opacity-30" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
          </svg>
          Loading...
        </>
      ) : (
        children
      )}
    </button>
  );
}
