import React from 'react';

export default function Card({ title, action, outlined = false, className = '', children }) {
  return (
    <section className={`${outlined ? 'card-outlined' : 'card'} ${className}`.trim()}>
      {(title || action) && (
        <div className="card-header">
          {title && <h2 className="card-title">{title}</h2>}
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
