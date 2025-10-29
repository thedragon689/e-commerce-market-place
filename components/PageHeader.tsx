import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Home } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  showBackButton?: boolean;
  showHomeButton?: boolean;
  backgroundGradient?: string;
}

export default function PageHeader({
  title,
  subtitle,
  icon,
  showBackButton = false,
  showHomeButton = false,
  backgroundGradient = 'from-purple-600 via-indigo-700 to-purple-800'
}: PageHeaderProps) {
  const gradientClass = `bg-gradient-to-r ${backgroundGradient}`;

  return (
    <div className={`${gradientClass} text-white shadow-lg`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-6">
          <div className="flex items-center space-x-4">
            {showBackButton && (
              <button
                onClick={() => window.history.back()}
                className="flex items-center text-white/80 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Indietro
              </button>
            )}
            {showHomeButton && (
              <Link href="/shop">
                <a className="flex items-center text-white/80 hover:text-white transition-colors">
                  <Home className="w-5 h-5 mr-2" />
                  Home
                </a>
              </Link>
            )}
            <div className="flex items-center space-x-3">
              {icon && (
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  {icon}
                </div>
              )}
              <div>
                <h1 className="text-3xl font-bold text-white">{title}</h1>
                {subtitle && (
                  <p className="text-white/80 text-sm mt-1">{subtitle}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

