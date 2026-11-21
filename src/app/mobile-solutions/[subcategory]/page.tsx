import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { prisma } from '@/lib/prisma';
import { ProductCard } from '@/components/product/ProductCard';
import { ArrowLeft } from 'lucide-react';
import { categories } from '@/lib/config';
import { ProductSubcategory } from '@prisma/client';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ subcategory: string }>;
}

const subcategoryMap: Record<string, ProductSubcategory> = {
  'freezers': 'FREEZERS',
  'toilets': 'TOILETS',
  'clinics': 'CLINICS',
  'trailers': 'TRAILERS',
  'cold-rooms': 'COLD_ROOMS',
  'ice': 'ICE',
  'insulated-panels': 'INSULATED_PANELS',
  'steel-structures': 'STEEL_STRUCTURES',
};

const subcategoryHeroImages: Record<string, string> = {
  freezers: '/engineering/freezer.jpeg',
  toilets: '/engineering/toilet-1.jpeg',
  clinics: '/engineering/structure-2.jpeg',
  trailers: '/engineering/trailer.jpeg',
  'cold-rooms': '/engineering/freezer.jpeg',
  ice: '/engineering/freezer.jpeg',
  'insulated-panels': '/engineering/structure-1.jpeg',
  'steel-structures': '/engineering/structure-3.jpeg',
};

export async function generateStaticParams() {
  return categories.MOBILE_SOLUTIONS.subcategories.map((sub) => ({
    subcategory: sub.slug,
  }));
}

export default async function MobileSolutionsSubcategoryPage({ params }: Props) {
  const { subcategory } = await params;
  const subcategoryValue = subcategoryMap[subcategory];

  if (!subcategoryValue) {
    notFound();
  }

  const subcategoryInfo = categories.MOBILE_SOLUTIONS.subcategories.find(
    (s) => s.slug === subcategory
  );

  const products = await prisma.product.findMany({
    where: {
      category: 'MOBILE_SOLUTIONS',
      subcategory: subcategoryValue,
      isActive: true,
    },
    include: {
      images: {
        where: { isPrimary: true },
        take: 1,
      },
    },
    orderBy: [
      { isFeatured: 'desc' },
      { createdAt: 'desc' },
    ],
  });

  const heroImage = subcategoryHeroImages[subcategory] || '/engineering/structure-2.jpeg';

  return (
    <div>
      {/* Header */}
      <section className="relative text-white py-12 md:py-16 overflow-hidden">
        <Image
          src={heroImage}
          alt={subcategoryInfo?.name || 'Mobile solutions'}
          fill
          className="absolute inset-0 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-eng-navy-deep/90 via-eng-navy-deep/80 to-eng-navy-deep/60" />
        <div className="container mx-auto px-4 relative z-10">
          <Link
            href="/mobile-solutions"
            className="inline-flex items-center gap-2 text-eng-cream/70 hover:text-white mb-4 transition"
          >
            <ArrowLeft size={20} />
            Back to Mobile Solutions
          </Link>
          <h1 className="text-4xl font-bold">{subcategoryInfo?.name || 'Products'}</h1>
          <p className="text-eng-cream/70 mt-2">
            Custom-built {subcategoryInfo?.name.toLowerCase() || subcategory} tailored to your requirements
          </p>
        </div>
      </section>

      {/* Products */}
      <section className="py-12 bg-eng-cream-light">
        <div className="container mx-auto px-4">
          {products.length > 0 ? (
            <>
              <p className="text-eng-steel mb-6">{products.length} products found</p>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} mode="quote" />
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <p className="text-eng-steel mb-4">No products available in this category yet.</p>
              <Link
                href="/mobile-solutions"
                className="text-eng-navy hover:text-eng-steel font-medium"
              >
                Browse all mobile solutions
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
