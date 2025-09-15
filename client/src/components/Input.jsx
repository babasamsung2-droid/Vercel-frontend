import React from 'react';

export default function Input({
  label,
  type = 'text',
  value,
  onChange,
  name,
  placeholder = '',
  required = false,
  hint,
  error,
  className = '',
  ...props
}) {
  const id = React.useId();
  return (
    <label htmlFor={id} className="block mb-3">
      {label && (
        <span className="mb-1 block text-sm font-medium text-gray-700">
          {label}
          {required ? ' *' : ''}
        </span>
      )}
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className={
          'w-full rounded-lg border border-gray-300 bg-white/95 px-3 py-2 text-sm outline-none transition ' +
          'focus:bg-white focus:border-primary-500 ring-primary-500 focus:ring-2 shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)] ' +
          (error ? 'border-red-400 focus:border-red-500 ring-red-500 ' : '') +
          className
        }
        {...props}
      />
      {error ? (
        <div className="mt-1 text-xs text-red-600">{error}</div>
      ) : hint ? (
        <div className="mt-1 text-xs text-gray-500">{hint}</div>
      ) : null}
    </label>
  );
}
