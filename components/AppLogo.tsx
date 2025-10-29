import React from 'react';
import Image from 'next/image';

interface AppLogoProps {
  width?: number;
  height?: number;
  className?: string;
}

const AppLogo: React.FC<AppLogoProps> = ({ width = 150, height = 150, className = '' }) => {
  return (
    <div className={`flex items-center ${className}`}>
      <Image
        src="/logo.png"
        alt="Nexsite Logo"
        width={width}
        height={height}
        className="object-contain"
        priority
      />
      <span className="ml-3 text-2xl font-bold text-gray-900">Nexsite</span>
    </div>
  );
};

export default AppLogo;



