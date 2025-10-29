import React from 'react';
import Head from 'next/head';
import PageHeader from './PageHeader';

interface StandardLayoutProps {
  title: string;
  description?: string;
  headerProps?: {
    subtitle?: string;
    icon?: React.ReactNode;
    showBackButton?: boolean;
    showHomeButton?: boolean;
    backgroundGradient?: string;
  };
  children: React.ReactNode;
  backgroundColor?: string;
}

export default function StandardLayout({
  title,
  description,
  headerProps = {},
  children,
  backgroundColor = 'bg-gray-50'
}: StandardLayoutProps) {
  return (
    <>
      <Head>
        <title>{title} - ArtistHub</title>
        <meta name="description" content={description || title} />
      </Head>

      <div className="min-h-screen">
        {/* Standard Header */}
        <PageHeader
          title={title}
          {...headerProps}
        />

        {/* Main Content */}
        <div className={`${backgroundColor} py-8`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {children}
          </div>
        </div>
      </div>
    </>
  );
}

