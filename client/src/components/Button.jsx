import React from 'react';

export default function Button({ variant = 'primary', children, className = '', ...props }) {
  return (
    <button
      type="button"
      className={`btn btn-${variant} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
