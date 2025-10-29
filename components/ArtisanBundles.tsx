import React from 'react';
import { ShoppingBag, Package, Gift, Coffee, Heart } from 'lucide-react';
import { useRouter } from 'next/router';

interface BundleProduct {
  id: string;
  name: string;
  price: number;
  image?: string;
}

interface ArtisanBundle {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  products: BundleProduct[];
  totalPrice: number;
  bundleDiscount: number;
  color: string;
  gradient: string;
}

interface ArtisanBundlesProps {
  currentProduct?: any;
  locale: string;
}

const ArtisanBundles: React.FC<ArtisanBundlesProps> = ({ currentProduct, locale }) => {
  const router = useRouter();

  const bundles: ArtisanBundle[] = [
    {
      id: 'breakfast',
      title: locale === 'it' ? 'Colazione Artigiana' : 'Artisan Breakfast',
      subtitle: locale === 'it' ? 'Set completo per una colazione gourmet' : 'Complete set for a gourmet breakfast',
      icon: Coffee,
      products: [
        { id: 'p1', name: 'Piatti in ceramica', price: 45 },
        { id: 'p2', name: 'Tazze personalizzate', price: 32 },
        { id: 'p3', name: 'Centrotavola', price: 28 },
      ],
      totalPrice: 105,
      bundleDiscount: 20,
      color: 'text-orange-400',
      gradient: 'from-orange-500 to-amber-500',
    },
    {
      id: 'ceramic_relax',
      title: locale === 'it' ? 'Relax in Ceramica' : 'Ceramic Relax',
      subtitle: locale === 'it' ? 'Spazio benessere fatto a mano' : 'Handcrafted wellness space',
      icon: Heart,
      products: [
        { id: 'p4', name: 'Vaso da soggiorno', price: 65 },
        { id: 'p5', name: 'Candele artigianali', price: 18 },
        { id: 'p6', name: 'Portacenere', price: 24 },
      ],
      totalPrice: 107,
      bundleDiscount: 25,
      color: 'text-pink-400',
      gradient: 'from-pink-500 to-rose-500',
    },
    {
      id: 'gift_box',
      title: locale === 'it' ? 'Gift Box Premium' : 'Premium Gift Box',
      subtitle: locale === 'it' ? 'Regalo curato con prodotti esclusivi' : 'Curated gift with exclusive products',
      icon: Gift,
      products: [
        { id: 'p7', name: 'Braccialetto artigianale', price: 45 },
        { id: 'p8', name: 'Scatola in legno', price: 35 },
        { id: 'p9', name: 'Etichetta personalizzata', price: 12 },
      ],
      totalPrice: 92,
      bundleDiscount: 15,
      color: 'text-purple-400',
      gradient: 'from-purple-500 to-indigo-500',
    },
  ];

  const calculateSavings = (bundle: ArtisanBundle) => {
    return bundle.totalPrice * (bundle.bundleDiscount / 100);
  };

  const getBundlePrice = (bundle: ArtisanBundle) => {
    return bundle.totalPrice - calculateSavings(bundle);
  };

  return (
    <div className="my-12">
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-bold text-white mb-2">
          {locale === 'it' ? 'Bundle Artigianali' : 'Artisan Bundles'}
        </h2>
        <p className="text-white/70 text-sm">
          {locale === 'it' ? 'Set tematici creati dai nostri artigiani' : 'Thematic sets created by our artisans'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {bundles.map((bundle) => {
          const IconComponent = bundle.icon;
          
          return (
            <div
              key={bundle.id}
              className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/20 rounded-2xl overflow-hidden hover:border-white/40 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer"
              onClick={() => router.push(`/bundle/${bundle.id}`)}
            >
              {/* Header with Icon */}
              <div className={`bg-gradient-to-r ${bundle.gradient} p-6`}>
                <div className="flex items-center justify-between">
                  <IconComponent className="w-10 h-10 text-white" />
                  <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
                    <span className="text-white text-sm font-bold">-{bundle.bundleDiscount}%</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-white mt-4">{bundle.title}</h3>
                <p className="text-white/90 text-sm mt-1">{bundle.subtitle}</p>
              </div>

              {/* Products List */}
              <div className="p-5 space-y-2">
                {bundle.products.map((product) => (
                  <div key={product.id} className="flex items-center justify-between text-sm">
                    <span className="text-white/70">✓ {product.name}</span>
                    <span className="text-white font-semibold">€{product.price}</span>
                  </div>
                ))}
              </div>

              {/* Divider */}
              <div className="border-t border-white/10 mx-5"></div>

              {/* Footer with Price */}
              <div className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-white/60 text-sm">
                    {locale === 'it' ? 'Totale:' : 'Total:'}
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-white/50 line-through text-sm">€{bundle.totalPrice.toFixed(2)}</span>
                    <span className="text-2xl font-bold text-white">
                      €{getBundlePrice(bundle).toFixed(2)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between mb-4">
                  <span className={`${bundle.color} font-semibold text-sm`}>
                    {locale === 'it' ? 'Risparmi:' : 'You save:'}
                  </span>
                  <span className={`${bundle.color} font-bold`}>
                    €{calculateSavings(bundle).toFixed(2)}
                  </span>
                </div>
                <button
                  className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:from-purple-500 hover:to-pink-500 transition-all duration-300"
                >
                  {locale === 'it' ? 'Aggiungi Bundle' : 'Add Bundle'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ArtisanBundles;

