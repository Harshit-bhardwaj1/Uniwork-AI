import React, { useState } from 'react';

export function EmployeeAvatar({
  initials,
  src,
  alt = '',
  colorClass = 'from-blue-600 to-indigo-600',
  size = 'md',
}) {
  const [imgError, setImgError] = useState(false);

  const sizes = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-12 w-12 text-base',
    xl: 'h-14 w-14 text-lg',
  };

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={alt || initials}
        onError={() => setImgError(true)}
        className={`shrink-0 rounded-full object-cover object-center shadow-sm ring-2 ring-white bg-slate-100 scale-[1.01] ${sizes[size]}`}
      />
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${colorClass} font-semibold text-white shadow-sm ring-2 ring-white ${sizes[size]}`}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}
