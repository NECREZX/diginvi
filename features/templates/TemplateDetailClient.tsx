'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Check, Heart, Monitor, Smartphone } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { TemplatePreviewVisual } from '@/components/TemplatePreviewVisual';
import { TEMPLATES } from '@/data/templates';
import { useDiginviData } from '@/hooks/useDiginviData';
import { createInvitationFromTemplate } from '@/services/invitationService';
import { InvitationTemplate } from '@/types';

interface TemplateDetailClientProps {
  template: InvitationTemplate;
}

export function TemplateDetailClient({ template }: TemplateDetailClientProps) {
  const router = useRouter();
  const { favoriteIds, toggleFavorite } = useDiginviData();
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [creating, setCreating] = useState(false);

  const isFav = favoriteIds.includes(template.id);
  const related = TEMPLATES.filter(
    (t) => t.id !== template.id && (t.category === template.category || t.style === template.style)
  ).slice(0, 3);

  const handleUseTemplate = async () => {
    setCreating(true);
    try {
      const inv = await createInvitationFromTemplate(template.id);
      router.push(`/builder/${inv.id}`);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#1C1917] flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-6 py-10">
        <div className="mb-8">
          <Link
            href="/templates"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#7A7067] hover:text-[#1C1917]"
          >
            <ArrowLeft className="w-4 h-4" />
            Templates
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16 border-b border-[#E7E5E4]">
          {/* Preview Column */}
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between mb-4">
              <div className="text-xs font-medium text-[#7A7067]">
                Template Preview
              </div>
              <div className="inline-flex p-0.5 bg-[#F5F5F4] border border-[#E7E5E4]">
                <button
                  type="button"
                  onClick={() => setDevice('desktop')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium ${
                    device === 'desktop'
                      ? 'bg-[#FFFFFF] text-[#1C1917]'
                      : 'text-[#7A7067]'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setDevice('mobile')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium ${
                    device === 'mobile'
                      ? 'bg-[#FFFFFF] text-[#1C1917]'
                      : 'text-[#7A7067]'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  Mobile
                </button>
              </div>
            </div>

            <div className="bg-[#F5F5F4] border border-[#E7E5E4] p-6 sm:p-10 flex items-center justify-center">
              <div
                className={`w-full transition-all duration-200 ${
                  device === 'mobile'
                    ? 'max-w-[340px] border-4 border-[#1C1917] bg-[#FFFFFF]'
                    : 'max-w-full'
                }`}
              >
                <TemplatePreviewVisual template={template} />
              </div>
            </div>
          </div>

          {/* Meta & Action Column */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="text-xs text-[#7A7067] flex items-center gap-2">
                <span>{template.category}</span>
                <span>·</span>
                <span>{template.style}</span>
              </div>

              <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#1C1917]">
                {template.name}
              </h1>

              <div className="mt-5 text-2xl font-bold tabular-nums text-[#1C1917]">
                {template.tier === 'free' ? 'Free' : `$${template.price}`}
              </div>

              {/* Palette Preview */}
              <div className="mt-8 pt-6 border-t border-[#E7E5E4]">
                <div className="text-xs font-semibold text-[#1C1917] mb-3">
                  Color System
                </div>
                <div className="flex items-center gap-3">
                  {[
                    template.defaultDesign.backgroundColor,
                    template.defaultDesign.sectionBackground,
                    template.defaultDesign.primaryColor,
                    template.defaultDesign.accentColor,
                  ].map((hex, i) => (
                    <div key={`${hex}-${i}`} className="flex items-center gap-2">
                      <span
                        className="w-6 h-6 border border-[#E7E5E4] block"
                        style={{ backgroundColor: hex }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Features */}
              <div className="mt-8 pt-6 border-t border-[#E7E5E4]">
                <div className="text-xs font-semibold text-[#1C1917] mb-4">
                  Template Features
                </div>
                <ul className="space-y-2.5">
                  {template.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2.5 text-sm text-[#5C4B3E]">
                      <Check className="w-4 h-4 text-[#8B6D52] shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-[#E7E5E4] space-y-3">
              <button
                type="button"
                disabled={creating}
                onClick={handleUseTemplate}
                className="w-full h-12 text-sm font-medium bg-[#1C1917] text-[#FFFFFF] hover:bg-[#5C4B3E] transition-colors disabled:opacity-60"
              >
                {creating ? 'Creating Invitation...' : 'Use Template'}
              </button>
              <button
                type="button"
                onClick={() => toggleFavorite(template.id)}
                className="w-full h-11 inline-flex items-center justify-center gap-2 text-sm font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4] transition-colors"
              >
                <Heart
                  className="w-4 h-4"
                  fill={isFav ? '#B45F46' : 'none'}
                  stroke={isFav ? '#B45F46' : 'currentColor'}
                />
                {isFav ? 'Saved to Favorites' : 'Add to Favorites'}
              </button>
            </div>
          </div>
        </div>

        {/* Related Templates */}
        <section className="pt-14">
          <h2 className="text-2xl font-bold tracking-tight text-[#1C1917] mb-8">
            Related Templates
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/templates/${item.slug}`}
                className="group block"
              >
                <TemplatePreviewVisual template={item} compact />
                <div className="pt-3 text-base font-semibold text-[#1C1917] group-hover:text-[#8B6D52]">
                  {item.name}
                </div>
                <div className="text-xs text-[#7A7067] mt-0.5">
                  {item.category} · {item.style} · {item.tier === 'free' ? 'Free' : `$${item.price}`}
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
