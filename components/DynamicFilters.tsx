import React from 'react';
import { Filter, Leaf, Globe, Award, MapPin, Sparkles, Star } from 'lucide-react';

interface DynamicFilter {
  id: string;
  label: string;
  icon: React.ElementType;
  color: string;
}

interface DynamicFiltersProps {
  category?: string;
  onFilterChange: (filterId: string, value: boolean) => void;
  locale: string;
}

const DynamicFilters: React.FC<DynamicFiltersProps> = ({ category, onFilterChange, locale }) => {
  const dynamicFilters: Record<string, DynamicFilter[]> = {
    all: [
      { id: 'eco', label: locale === 'it' ? 'Solo prodotti Eco' : 'Eco-friendly Only', icon: Leaf, color: 'text-green-400' },
      { id: 'handmade', label: locale === 'it' ? 'Fatto a mano' : 'Handmade', icon: Award, color: 'text-purple-400' },
      { id: 'local', label: locale === 'it' ? 'Made in Italy' : 'Made in Italy', icon: Globe, color: 'text-blue-400' },
      { id: 'verified', label: locale === 'it' ? 'Solo verificati' : 'Verified Only', icon: Sparkles, color: 'text-yellow-400' },
    ],
    pottery: [
      { id: 'raku', label: 'Raku tecnique', icon: MapPin, color: 'text-orange-400' },
      { id: 'hand_painted', label: locale === 'it' ? 'Dipinto a mano' : 'Hand-painted', icon: Award, color: 'text-pink-400' },
      { id: 'traditional', label: locale === 'it' ? 'Tradizionale' : 'Traditional', icon: Award, color: 'text-purple-400' },
    ],
    art: [
      { id: 'original', label: locale === 'it' ? 'Originali' : 'Original', icon: Award, color: 'text-purple-400' },
      { id: 'limited_edition', label: locale === 'it' ? 'Edizione limitata' : 'Limited Edition', icon: Star, color: 'text-gold-400' },
      { id: 'framed', label: locale === 'it' ? 'Incorniciato' : 'Framed', icon: Award, color: 'text-blue-400' },
    ],
    jewelry: [
      { id: 'precious_metal', label: locale === 'it' ? 'Metalli preziosi' : 'Precious Metal', icon: Award, color: 'text-gold-400' },
      { id: 'custom_sizable', label: locale === 'it' ? 'Taglia personalizzabile' : 'Custom Sizable', icon: Award, color: 'text-purple-400' },
    ],
  };

  const getFilters = () => {
    return dynamicFilters[category || 'all'] || dynamicFilters.all;
  };

  const [activeFilters, setActiveFilters] = React.useState<Set<string>>(new Set());

  const toggleFilter = (filterId: string) => {
    const newActive = new Set(activeFilters);
    if (newActive.has(filterId)) {
      newActive.delete(filterId);
    } else {
      newActive.add(filterId);
    }
    setActiveFilters(newActive);
    onFilterChange(filterId, newActive.has(filterId));
  };

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-4">
        <Filter className="w-5 h-5 text-white/70" />
        <h3 className="text-lg font-semibold text-white">
          {locale === 'it' ? 'Filtri intelligenti' : 'Smart Filters'}
        </h3>
      </div>
      
      <div className="flex flex-wrap gap-3">
        {getFilters().map((filter) => {
          const IconComponent = filter.icon;
          const isActive = activeFilters.has(filter.id);
          
          return (
            <button
              key={filter.id}
              onClick={() => toggleFilter(filter.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-all duration-300 ${
                isActive
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/30'
                  : 'bg-white/10 text-white/80 hover:bg-white/20 hover:text-white border border-white/20'
              }`}
            >
              <IconComponent className={`w-4 h-4 ${filter.color}`} />
              <span>{filter.label}</span>
              {isActive && <span className="ml-1">✓</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default DynamicFilters;

