import React, { memo } from 'react';

const LoadingSpinner = ({ size = 'md', text = 'Yükleniyor...', color = 'blue' }) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16'
  };

  const colorClasses = {
    blue: 'border-blue-600',
    purple: 'border-purple-600',
    green: 'border-green-600',
    red: 'border-red-600'
  };

  return (
    <div className="flex flex-col items-center justify-center p-4 animate-fade-in">
      <div 
        className={`${sizeClasses[size]} border-4 border-gray-200 border-t-transparent rounded-full animate-spin ${colorClasses[color]}`}
      />
      {text && (
        <p className="mt-4 text-gray-600 text-center font-medium">
          {text}<span className="loading-dots"></span>
        </p>
      )}
    </div>
  );
};

export default memo(LoadingSpinner); 