'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Check,
  Columns3,
  Eye,
  Heart,
  Search,
  X,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Modal } from '@/components/Modal';
import { TemplatePreviewVisual } from '@/components/TemplatePreviewVisual';
import { EVENT_CATEGORIES, TEMPLATE_STYLES } from '@/config/app';
import { TEMPLATES } from '@/data/templates';
import { useDiginviData } from '@/hooks/useDiginviData';
import { createInvitationFromTemplate } from '@/services/invitationService';
import { InvitationTemplate } from '@/types';

export function TemplateGalleryClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';

  const { favoriteIds, toggleFavorite } = useDiginviData();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>(initialCategory);
  const [style, setStyle] = useState<string>('All');
  const [priceFilter, setPriceFilter] = useState<'all' | 'free' | 'premium'>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'newest'>('popular');
  const [previewTemplate, setPreviewTemplate] = useState<InvitationTemplate | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [creatingId, setCreatingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TEMPLATES.filter((t) => {
      if (category !== 'All' && t.category !== category) return false;
      if (style !== 'All' && t.style !== style) return false;
      if (priceFilter !== 'all' && t.tier !== priceFilter) return false;
      if (
        q &&
        !t.name.toLowerCase().includes(q) &&
        !t.category.toLowerCase().includes(q) &&
        !t.style.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return b.popularity - a.popularity;
    });
  }, [search, category, style, priceFilter, sortBy]);

  const compareList = useMemo(
    () => TEMPLATES.filter((t) => compareIds.includes(t.id)),
    [compareIds]
  );

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  };

  const handleUseTemplate = async (templateId: string) => {
    setCreatingId(templateId);
    try {
      const inv = await createInvitationFromTemplate(templateId);
      router.push(`/builder/${inv.id}`);
    } finally {
      setCreatingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#1C1917] flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E7E5E4]">
          <div>
            <div className="text-xs font-medium text-[#8B6D52]">
              {filtered.length} Templates
            </div>
            <h1 className="mt-1 text-3xl sm:text-4xl font-bold tracking-tight text-[#1C1917]">
              Template Gallery
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {compareIds.length > 0 && (
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="inline-flex items-center gap-2 h-10 px-4 text-xs font-medium bg-[#8B6D52] text-[#FFFFFF] hover:bg-[#5C4B3E] transition-colors whitespace-nowrap"
              >
                <Columns3 className="w-4 h-4" />
                Compare ({compareIds.length}/3)
              </button>
            )}
            <Link
              href="/dashboard?tab=favorites"
              className="inline-flex items-center gap-2 h-10 px-4 text-xs font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4] transition-colors whitespace-nowrap"
            >
              <Heart className="w-3.5 h-3.5 text-[#B45F46]" />
              Favorites ({favoriteIds.length})
            </Link>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="py-6 border-b border-[#E7E5E4] grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-[#7A7067] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search template"
              aria-label="Search template"
              className="w-full h-10 pl-10 pr-3 text-sm bg-[#FFFFFF] border border-[#E7E5E4] text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Category Filter"
              className="w-full h-10 px-3 text-sm bg-[#FFFFFF] border border-[#E7E5E4] text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
            >
              <option value="All">All Categories</option>
              {EVENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              aria-label="Style Filter"
              className="w-full h-10 px-3 text-sm bg-[#FFFFFF] border border-[#E7E5E4] text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
            >
              <option value="All">All Styles</option>
              {TEMPLATE_STYLES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <div className="grid grid-cols-3 h-10 p-0.5 bg-[#F5F5F4] border border-[#E7E5E4]">
              {(['all', 'free', 'premium'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setPriceFilter(tier)}
                  className={`text-xs font-medium capitalize transition-colors ${
                    priceFilter === tier
                      ? 'bg-[#FFFFFF] text-[#1C1917]'
                      : 'text-[#7A7067] hover:text-[#1C1917]'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'popular' | 'newest')}
              aria-label="Sort Templates"
              className="w-full h-10 px-3 text-sm bg-[#FFFFFF] border border-[#E7E5E4] text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
            >
              <option value="popular">Sort: Popular</option>
              <option value="newest">Sort: Newest</option>
            </select>
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="py-20 text-center border-b border-[#E7E5E4]">
            <div className="text-base font-semibold text-[#1C1917]">
              No Templates Found
            </div>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('All');
                setStyle('All');
                setPriceFilter('all');
              }}
              className="mt-4 h-10 px-5 text-xs font-medium bg-[#1C1917] text-[#FFFFFF]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="py-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((template) => {
              const isFav = favoriteIds.includes(template.id);
              const isCompared = compareIds.includes(template.id);
              return (
                <article key={template.id} className="flex flex-col">
                  <Link href={`/templates/${template.slug}`} className="block">
                    <TemplatePreviewVisual template={template} compact />
                  </Link>

                  <div className="pt-4 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={`/templates/${template.slug}`}
                        className="text-base font-semibold text-[#1C1917] hover:text-[#8B6D52] truncate block"
                      >
                        {template.name}
                      </Link>
                      <div className="mt-1 text-xs text-[#7A7067] flex items-center gap-2">
                        <span>{template.category}</span>
                        <span>·</span>
                        <span>{template.style}</span>
                        <span>·</span>
                        <span className="font-semibold text-[#1C1917]">
                          {template.tier === 'free' ? 'Free' : `$${template.price}`}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleCompare(template.id)}
                        className={`h-9 px-2.5 text-xs font-medium border transition-colors ${
                          isCompared
                            ? 'bg-[#1C1917] text-[#FFFFFF] border-[#1C1917]'
                            : 'border-[#E7E5E4] text-[#7A7067] hover:text-[#1C1917]'
                        }`}
                        title="Compare Template"
                      >
                        {isCompared ? 'Added' : 'Compare'}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(template.id)}
                        className="w-9 h-9 inline-flex items-center justify-center border border-[#E7E5E4] text-[#7A7067] hover:border-[#B45F46]"
                        aria-label={`Favorite ${template.name}`}
                      >
                        <Heart
                          className="w-4 h-4"
                          fill={isFav ? '#B45F46' : 'none'}
                          stroke={isFav ? '#B45F46' : 'currentColor'}
                        />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#F5F5F4] grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewTemplate(template)}
                      className="inline-flex items-center justify-center gap-1.5 h-10 text-xs font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4]"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Preview
                    </button>
                    <Link
                      href={`/templates/${template.slug}`}
                      className="inline-flex items-center justify-center h-10 text-xs font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4]"
                    >
                      Detail
                    </Link>
                    <button
                      type="button"
                      disabled={creatingId === template.id}
                      onClick={() => handleUseTemplate(template.id)}
                      className="inline-flex items-center justify-center h-10 text-xs font-medium bg-[#1C1917] text-[#FFFFFF] hover:bg-[#5C4B3E] disabled:opacity-60"
                    >
                      {creatingId === template.id ? '...' : 'Use'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <Footer />

      {/* Quick Mobile Preview Modal */}
      <Modal
        open={Boolean(previewTemplate)}
        onClose={() => setPreviewTemplate(null)}
        title={previewTemplate ? `${previewTemplate.name} — Preview` : ''}
        maxWidthClass="max-w-lg"
      >
        {previewTemplate && (
          <div className="space-y-5">
            <div className="mx-auto max-w-[340px] border-4 border-[#1C1917] p-1 bg-[#FFFFFF]">
              <TemplatePreviewVisual template={previewTemplate} />
            </div>
            <div className="flex items-center justify-between text-xs text-[#7A7067] border-t border-[#E7E5E4] pt-4">
              <span>
                {previewTemplate.category} · {previewTemplate.style}
              </span>
              <span className="font-semibold text-[#1C1917]">
                {previewTemplate.tier === 'free' ? 'Free' : `$${previewTemplate.price}`}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Link
                href={`/templates/${previewTemplate.slug}`}
                className="inline-flex items-center justify-center h-11 text-sm font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4]"
              >
                Template Detail
              </Link>
              <button
                type="button"
                onClick={() => handleUseTemplate(previewTemplate.id)}
                className="inline-flex items-center justify-center h-11 text-sm font-medium bg-[#1C1917] text-[#FFFFFF] hover:bg-[#5C4B3E]"
              >
                Use Template
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Template Comparison Modal */}
      <Modal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        title="Template Comparison"
        maxWidthClass="max-w-4xl"
      >
        {compareList.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#7A7067]">
            No Templates Selected
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {compareList.map((tpl) => (
              <div key={tpl.id} className="border border-[#E7E5E4] p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold text-[#1C1917] truncate">
                      {tpl.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleCompare(tpl.id)}
                      className="text-[#7A7067] hover:text-[#1C1917]"
                      aria-label="Remove from comparison"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <TemplatePreviewVisual template={tpl} compact />
                  <div className="mt-4 space-y-2 text-xs">
                    <div className="flex justify-between py-1.5 border-b border-[#F5F5F4]">
                      <span className="text-[#7A7067]">Category</span>
                      <span className="font-medium text-[#1C1917]">{tpl.category}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-[#F5F5F4]">
                      <span className="text-[#7A7067]">Style</span>
                      <span className="font-medium text-[#1C1917]">{tpl.style}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-[#F5F5F4]">
                      <span className="text-[#7A7067]">Price</span>
                      <span className="font-medium text-[#1C1917]">
                        {tpl.tier === 'free' ? 'Free' : `$${tpl.price}`}
                      </span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-[#F5F5F4]">
                      <span className="text-[#7A7067]">Sections</span>
                      <span className="font-medium tabular-nums text-[#1C1917]">
                        {tpl.defaultSections.length}
                      </span>
                    </div>
                  </div>
                  <ul className="mt-3 space-y-1.5">
                    {tpl.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-xs text-[#5C4B3E]">
                        <Check className="w-3.5 h-3.5 text-[#8B6D52] shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleUseTemplate(tpl.id)}
                  className="mt-5 w-full h-10 text-xs font-medium bg-[#1C1917] text-[#FFFFFF] hover:bg-[#5C4B3E]"
                >
                  Use Template
                </button>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
