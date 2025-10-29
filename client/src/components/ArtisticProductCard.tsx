import React from 'react';
import { PlaceholderImage } from './PlaceholderImage';

interface ArtisticProduct {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  longDescription: string;
  price: number;
  originalPrice?: number;
  sku: string;
  stockQuantity: number;
  material: string;
  technique: string;
  artist: {
    id: string;
    name: string;
    type: string;
    location: string;
  };
  category: {
    id: string;
    name: string;
    slug: string;
  };
  isActive: boolean;
  isFeatured: boolean;
}

interface ArtisticProductCardProps {
  product: ArtisticProduct;
  onAddToCart?: (product: ArtisticProduct) => void;
}

export const ArtisticProductCard: React.FC<ArtisticProductCardProps> = ({
  product,
  onAddToCart
}) => {
  const isOutOfStock = product.stockQuantity <= 0;
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const discountPercentage = hasDiscount 
    ? Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)
    : 0;

  const getPlaceholderComponent = () => {
    switch (product.id) {
      case '001': return <PlaceholderImage width={300} height={300} text="Vaso Raku 'Nebbia'" category="pottery" />;
      case '002': return <PlaceholderImage width={300} height={375} text="Quadro 'Sussurri d'Inchiostro'" category="art" />;
      case '003': return <PlaceholderImage width={300} height={225} text="Bracciale Lino e Rame" category="craft" />;
      case '004': return <PlaceholderImage width={300} height={300} text="Ciotola 'Terra di Siena'" category="pottery" />;
      case '005': return <PlaceholderImage width={300} height={225} text="Mobiletto 'Radici'" category="craft" />;
      default: return <PlaceholderImage width={300} height={300} text={product.name} category={product.category.slug} />;
    }
  };

  const handleAddToCart = () => {
    if (onAddToCart) {
      onAddToCart(product);
    }
  };

  return (
    <div className="group relative bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden border border-gray-200">
      {/* Product Image */}
      <div className="relative aspect-square overflow-hidden">
        {getPlaceholderComponent()}
        
        {/* Discount Badge */}
        {hasDiscount && (
          <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            -{discountPercentage}%
          </div>
        )}
        
        {/* Out of Stock Overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <span className="text-white font-semibold text-lg">Esaurito</span>
          </div>
        )}

        {/* Category Badge */}
        <div className="absolute top-3 right-3">
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
            product.category.slug === 'art' ? 'bg-purple-100 text-purple-800' :
            product.category.slug === 'pottery' ? 'bg-orange-100 text-orange-800' :
            'bg-green-100 text-green-800'
          }`}>
            {product.category.name}
          </span>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
          {product.name}
        </h3>
        
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {product.shortDescription}
        </p>

        {/* Artist Info */}
        <div className="mb-3">
          <p className="text-xs text-gray-500">
            <span className="font-medium">Artista:</span> {product.artist.name}
          </p>
          <p className="text-xs text-gray-500">
            <span className="font-medium">Tecnica:</span> {product.technique}
          </p>
          <p className="text-xs text-gray-500">
            <span className="font-medium">Materiale:</span> {product.material}
          </p>
        </div>

        {/* Price */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <span className="text-xl font-bold text-gray-900">
              €{product.price.toFixed(2)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-gray-500 line-through">
                €{product.originalPrice!.toFixed(2)}
              </span>
            )}
          </div>
          
          <div className="text-xs text-gray-500">
            SKU: {product.sku}
          </div>
        </div>

        {/* Stock Info */}
        <div className="mb-3">
          {product.stockQuantity > 0 ? (
            <span className="text-sm text-green-600">
              {product.stockQuantity > 10 
                ? 'Disponibile' 
                : `Solo ${product.stockQuantity} rimasti`
              }
            </span>
          ) : (
            <span className="text-sm text-red-600">Esaurito</span>
          )}
        </div>

        {/* Add to Cart Button */}
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`w-full py-2 px-4 rounded-md font-medium transition-colors ${
            isOutOfStock
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {isOutOfStock ? 'Non Disponibile' : 'Aggiungi al Carrello'}
        </button>
      </div>
    </div>
  );
};
