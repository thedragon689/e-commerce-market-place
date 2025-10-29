import React, { useState, useEffect, useRef } from 'react';
import { Search, Lightbulb, TrendingUp, Sparkles } from 'lucide-react';

interface SearchSuggestion {
  type: 'product' | 'category' | 'seller' | 'synonym';
  text: string;
  description?: string;
  slug?: string;
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface SmartSearchProps {
  onSearch: (query: string) => void;
  placeholder?: string;
  categories?: Category[];
}

// Synonyms for common materials and techniques
const synonyms: Record<string, string[]> = {
  'ceramica': ['pottery', 'terracotta', 'terracotta', 'porcellana', 'maiolica'],
  'legno': ['wood', 'wooden', 'timber', 'hardwood'],
  'tessuto': ['fabric', 'textile', 'cloth', 'material'],
  'pietra': ['stone', 'marble', 'granite', 'quartz'],
  'vetro': ['glass', 'crystal', 'murano'],
  'metallo': ['metal', 'bronze', 'copper', 'iron'],
  'dipinto': ['painted', 'artwork', 'canvas', 'painting'],
  'intagliato': ['carved', 'engraved', 'sculpted'],
  'forgiato': ['forged', 'wrought', 'smelted'],
  'fatto a mano': ['handmade', 'artisanal', 'handcrafted'],
};

// Popular searches for suggestions
const popularSearches = [
  { text: 'Vasi in ceramica', category: 'Ceramica' },
  { text: 'Gioielli artigianali', category: 'Bijoux' },
  { text: 'Sculture in legno', category: 'Scultura' },
  { text: 'Dipinti a olio', category: 'Arte' },
  { text: 'Piatti in porcellana', category: 'Casa' },
];

const SmartSearch: React.FC<SmartSearchProps> = ({ onSearch, placeholder = 'Cerca prodotti...', categories = [] }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const generateSuggestions = (searchQuery: string) => {
    if (!searchQuery.trim()) {
      return [];
    }

    const query = searchQuery.toLowerCase();
    const sug: SearchSuggestion[] = [];

    // Check for category matches
    categories?.forEach(category => {
      if (category.name.toLowerCase().includes(query) || 
          category.slug.toLowerCase().includes(query)) {
        sug.push({
          type: 'category',
          text: category.name,
          description: 'Categoria',
          slug: category.slug
        });
      }
    });

    // Check for synonyms
    Object.entries(synonyms).forEach(([key, values]) => {
      if (query.includes(key.toLowerCase())) {
        values.forEach(syn => {
          sug.push({
            type: 'synonym',
            text: `Forse cercavi: ${syn}`,
            description: `Sinonimo per "${key}"`
          });
        });
      }
    });

    // Add popular searches if query is similar
    popularSearches.forEach(pop => {
      if (pop.text.toLowerCase().includes(query) || query.includes(pop.text.toLowerCase().split(' ')[0])) {
        sug.push({
          type: 'product',
          text: pop.text,
          description: pop.category
        });
      }
    });

    // Add "Did you mean" suggestions
    if (query.length > 3) {
      const commonCorrections: Record<string, string> = {
        'seramica': 'ceramica',
        'legma': 'legno',
        'medallo': 'metallo',
        'ceramika': 'ceramica',
      };

      if (commonCorrections[query]) {
        sug.push({
          type: 'synonym',
          text: `Intendevi: ${commonCorrections[query]}?`,
          description: 'Correzione automatica'
        });
      }
    }

    return sug.slice(0, 5); // Limit to 5 suggestions
  };

  const handleSearch = (searchQuery: string, suggestionType?: string, categorySlug?: string) => {
    setQuery(searchQuery);
    onSearch(searchQuery);
    setShowSuggestions(false);
    
    // If it's a category suggestion, navigate to that category filter
    if (suggestionType === 'category' && categorySlug) {
      // This will be handled by the parent component through a callback
      onSearch(`category:${categorySlug}`);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    
    if (value.length > 1) {
      const sug = generateSuggestions(value);
      setSuggestions(sug);
      setShowSuggestions(sug.length > 0);
    } else {
      setShowSuggestions(false);
    }
  };

  const getSuggestionIcon = (type: string) => {
    switch (type) {
      case 'synonym':
        return <Lightbulb className="w-4 h-4 text-yellow-400" />;
      case 'product':
        return <Search className="w-4 h-4 text-blue-400" />;
      case 'category':
        return <Sparkles className="w-4 h-4 text-purple-400" />;
      case 'seller':
        return <TrendingUp className="w-4 h-4 text-green-400" />;
      default:
        return <Search className="w-4 h-4" />;
    }
  };

  return (
    <div ref={searchRef} className="relative w-full">
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-white/60" />
        </div>
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => query.length > 1 && suggestions.length > 0 && setShowSuggestions(true)}
          placeholder={placeholder}
          className="w-full pl-12 pr-10 py-4 bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400/50 transition-all text-sm sm:text-base"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              setSuggestions([]);
              setShowSuggestions(false);
            }}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/60 hover:text-white transition-colors"
          >
            ✕
          </button>
        )}
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-50 w-full mt-2 bg-gradient-to-b from-slate-900 to-slate-800 backdrop-blur-xl border border-white/20 rounded-xl shadow-2xl overflow-hidden">
          <div className="py-2">
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleSearch(suggestion.text, suggestion.type, suggestion.slug)}
                className="w-full px-4 py-3 flex items-start gap-3 hover:bg-white/10 transition-colors text-left"
              >
                <div className="mt-1">
                  {getSuggestionIcon(suggestion.type)}
                </div>
                <div className="flex-1">
                  <div className="text-white font-medium text-sm">
                    {suggestion.text}
                  </div>
                  {suggestion.description && (
                    <div className="text-white/60 text-xs mt-0.5">
                      {suggestion.description}
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
          
          {/* Popular Searches Footer */}
          {query.length === 0 && (
            <div className="border-t border-white/10 px-4 py-3">
              <div className="text-white/50 text-xs font-semibold mb-2">Ricerche popolari</div>
              <div className="flex flex-wrap gap-2">
                {popularSearches.slice(0, 3).map((pop, index) => (
                  <button
                    key={index}
                    onClick={() => handleSearch(pop.text)}
                    className="px-3 py-1 bg-white/10 hover:bg-white/20 text-white/80 hover:text-white text-xs rounded-lg transition-colors"
                  >
                    {pop.text}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SmartSearch;

