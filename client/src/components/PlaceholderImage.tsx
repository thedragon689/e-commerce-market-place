import React from 'react';

interface PlaceholderImageProps {
  width?: number;
  height?: number;
  text?: string;
  category?: string;
  className?: string;
}

export const PlaceholderImage: React.FC<PlaceholderImageProps> = ({
  width = 400,
  height = 300,
  text = "Immagine",
  category = "product",
  className = ""
}) => {
  const getCategoryColor = (cat: string) => {
    switch (cat.toLowerCase()) {
      case 'art': return '#8B5CF6'; // Purple
      case 'pottery': return '#F59E0B'; // Orange
      case 'craft': return '#10B981'; // Green
      default: return '#3B82F6'; // Blue
    }
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat.toLowerCase()) {
      case 'art':
        return (
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" 
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        );
      case 'pottery':
        return (
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" 
                fill="currentColor"/>
        );
      case 'craft':
        return (
          <path d="M9 12l2 2 4-4M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z" 
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        );
      default:
        return (
          <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" 
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        );
    }
  };

  const color = getCategoryColor(category);
  const icon = getCategoryIcon(category);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Background */}
      <rect width={width} height={height} fill="#F8FAFC" />
      
      {/* Gradient overlay */}
      <defs>
        <linearGradient id={`gradient-${category}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity="0.1" />
          <stop offset="100%" stopColor={color} stopOpacity="0.05" />
        </linearGradient>
      </defs>
      
      <rect width={width} height={height} fill={`url(#gradient-${category})`} />
      
      {/* Pattern */}
      <defs>
        <pattern id={`pattern-${category}`} x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
          <circle cx="20" cy="20" r="1" fill={color} opacity="0.1" />
        </pattern>
      </defs>
      
      <rect width={width} height={height} fill={`url(#pattern-${category})`} />
      
      {/* Icon */}
      <g transform={`translate(${width/2 - 24}, ${height/2 - 24})`}>
        <rect x="0" y="0" width="48" height="48" rx="8" fill={color} opacity="0.1" />
        <svg x="12" y="12" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
          {icon}
        </svg>
      </g>
      
      {/* Text */}
      <text
        x={width/2}
        y={height/2 + 40}
        textAnchor="middle"
        fontSize="16"
        fill={color}
        fontWeight="500"
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        {text}
      </text>
      
      {/* Category label */}
      <text
        x={width/2}
        y={height/2 + 60}
        textAnchor="middle"
        fontSize="12"
        fill="#64748B"
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        {category.toUpperCase()}
      </text>
    </svg>
  );
};

// Predefined placeholder components for each product
export const VasoRakuPlaceholder = () => (
  <PlaceholderImage 
    width={400} 
    height={400} 
    text="Vaso Raku 'Nebbia'" 
    category="pottery" 
  />
);

export const QuadroPlaceholder = () => (
  <PlaceholderImage 
    width={400} 
    height={500} 
    text="Quadro 'Sussurri d'Inchiostro'" 
    category="art" 
  />
);

export const BraccialePlaceholder = () => (
  <PlaceholderImage 
    width={400} 
    height={300} 
    text="Bracciale Lino e Rame" 
    category="craft" 
  />
);

export const CiotolaPlaceholder = () => (
  <PlaceholderImage 
    width={400} 
    height={400} 
    text="Ciotola 'Terra di Siena'" 
    category="pottery" 
  />
);

export const MobilettoPlaceholder = () => (
  <PlaceholderImage 
    width={400} 
    height={300} 
    text="Mobiletto 'Radici'" 
    category="craft" 
  />
);

// Category placeholders
export const ArtCategoryPlaceholder = () => (
  <PlaceholderImage 
    width={300} 
    height={200} 
    text="Arte" 
    category="art" 
  />
);

export const PotteryCategoryPlaceholder = () => (
  <PlaceholderImage 
    width={300} 
    height={200} 
    text="Ceramica" 
    category="pottery" 
  />
);

export const CraftCategoryPlaceholder = () => (
  <PlaceholderImage 
    width={300} 
    height={200} 
    text="Artigianato" 
    category="craft" 
  />
);
