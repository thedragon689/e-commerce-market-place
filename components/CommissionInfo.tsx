import React from 'react';
import { Info, TrendingUp, Shield, Award, Crown } from 'lucide-react';
import { sellerTiers, categoryCommissions } from '../lib/commissionStructure';

interface CommissionInfoProps {
  locale: string;
}

const CommissionInfo: React.FC<CommissionInfoProps> = ({ locale }) => {
  const getIcon = (tierName: string) => {
    if (tierName.includes('Premium')) return Crown;
    if (tierName.includes('Partner')) return Award;
    if (tierName.includes('Certificato')) return Shield;
    return TrendingUp;
  };

  return (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 md:p-8 border border-white/10">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
          <Info className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-white">
            {locale === 'it' ? 'Struttura Commissioni' : 'Commission Structure'}
          </h3>
          <p className="text-white/60 text-sm">
            {locale === 'it' ? 'Tariffe trasparenti per ogni tipo di venditore' : 'Transparent fees for each seller type'}
          </p>
        </div>
      </div>

      {/* Seller Tiers */}
      <div className="space-y-4 mb-8">
        <h4 className="text-white font-semibold mb-3">
          {locale === 'it' ? 'Tipi di Venditore' : 'Seller Tiers'}
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sellerTiers.map((tier) => {
            const IconComponent = getIcon(tier.name);
            return (
              <div
                key={tier.id}
                className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:border-white/20 transition-all"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <IconComponent className={`w-5 h-5 ${
                      tier.id === 'premium_seller' ? 'text-yellow-400' :
                      tier.id === 'partner_company' ? 'text-blue-400' :
                      tier.id === 'certified_artisan' ? 'text-green-400' :
                      'text-purple-400'
                    }`} />
                    <h5 className="text-white font-semibold text-sm">{tier.name}</h5>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-white">{tier.baseFee}%</div>
                    <div className="text-white/50 text-xs">{locale === 'it' ? 'commissione' : 'commission'}</div>
                  </div>
                </div>
                <ul className="space-y-1">
                  {tier.benefits.slice(0, 3).map((benefit, index) => (
                    <li key={index} className="text-white/70 text-xs flex items-center gap-2">
                      <span className="text-green-400">✓</span>
                      {benefit}
                    </li>
                  ))}
                  <li className="text-white/50 text-xs">
                    + {tier.benefits.length - 3} {locale === 'it' ? 'altri vantaggi' : 'more benefits'}
                  </li>
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      {/* Category Commissions */}
      <div className="space-y-4">
        <h4 className="text-white font-semibold mb-3">
          {locale === 'it' ? 'Commissioni per Categoria' : 'Category Fees'}
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {categoryCommissions.map((category) => (
            <div
              key={category.categoryId}
              className="bg-white/5 backdrop-blur-sm rounded-lg p-3 border border-white/10"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-white text-sm font-medium line-clamp-1">
                  {category.categoryName}
                </span>
                <span className="text-purple-400 font-bold text-sm">
                  {category.suggestedFee}%
                </span>
              </div>
              {category.notes && (
                <p className="text-white/50 text-xs line-clamp-2">
                  {category.notes}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Info Box */}
      <div className="mt-6 p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-xl">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
          <div className="text-white/80 text-sm">
            {locale === 'it' ? (
              <>
                <strong>Come funziona:</strong> La commissione finale applicata è quella più alta tra il tuo tier di venditore e la categoria del prodotto. 
                Ad esempio, un Venditore Occasionale (8%) che vende Bijoux (15%) pagherà il 15%.
              </>
            ) : (
              <>
                <strong>How it works:</strong> The final commission applied is the highest between your seller tier and the product category. 
                For example, a Casual Seller (8%) selling Jewelry (15%) will pay 15%.
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommissionInfo;

