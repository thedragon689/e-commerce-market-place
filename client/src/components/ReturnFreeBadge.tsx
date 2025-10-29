import React from 'react';

interface ReturnFreeBadgeProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const ReturnFreeBadge: React.FC<ReturnFreeBadgeProps> = ({ 
  className = '', 
  size = 'sm' 
}) => {
  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-base px-4 py-2'
  };

  return (
    <div className={`inline-flex items-center gap-1.5 ${sizeClasses[size]} bg-green-50 text-green-700 border border-green-200 rounded-lg font-medium ${className}`}>
      <svg 
        className="w-4 h-4" 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
      >
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          strokeWidth={2} 
          d="M5 13l4 4L19 7" 
        />
      </svg>
      <span className="font-semibold">Reso Gratuito</span>
      <span className="text-green-600">entro 30 giorni</span>
    </div>
  );
};

// Variante con icona wrapping/return più esplicita
export const ReturnFreeBadgeDetailed: React.FC<ReturnFreeBadgeProps> = ({ 
  className = '',
  size = 'sm' 
}) => {
  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-base px-4 py-2'
  };

  return (
    <div className={`inline-flex items-center gap-2 ${sizeClasses[size]} bg-blue-50 text-blue-700 border border-blue-200 rounded-lg font-medium ${className}`}>
      <svg 
        className="w-5 h-5" 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
      >
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          strokeWidth={2} 
          d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" 
        />
      </svg>
      <div className="flex flex-col">
        <span className="font-semibold leading-tight">Reso Gratuito</span>
        <span className="text-xs text-blue-600 font-normal">entro 30 giorni dalla consegna</span>
      </div>
    </div>
  );
};

// Badge compatto per schede prodotto
export const ReturnFreeBadgeCompact: React.FC<{ className?: string }> = ({ 
  className = '' 
}) => {
  return (
    <div className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 bg-green-100 text-green-800 rounded-md ${className}`}>
      <svg 
        className="w-3 h-3" 
        fill="currentColor" 
        viewBox="0 0 20 20"
      >
        <path 
          fillRule="evenodd" 
          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" 
          clipRule="evenodd" 
        />
      </svg>
      <span>Reso 30gg</span>
    </div>
  );
};

