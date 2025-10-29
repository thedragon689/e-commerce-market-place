import React, { useState } from 'react';

export const HartistHubLogo: React.FC = () => {
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const handleImageLoad = () => {
    setIsLoading(false);
  };

  const handleImageError = () => {
    setImageError(true);
    setIsLoading(false);
  };

  if (imageError) {
    return (
      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
        <span className="text-white font-bold text-lg sm:text-xl">N</span>
      </div>
    );
  }

  return (
    <div className="relative">
      {isLoading && (
        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-200 rounded-lg animate-pulse flex items-center justify-center">
          <div className="w-6 h-6 bg-gray-300 rounded"></div>
        </div>
      )}
      <img
        src="/logo.png"
        alt="HARTIST HUB Logo"
        className={`w-10 h-10 sm:w-12 sm:h-12 rounded-lg object-contain ${isLoading ? 'hidden' : 'block'}`}
        onLoad={handleImageLoad}
        onError={handleImageError}
      />
    </div>
  );
};
