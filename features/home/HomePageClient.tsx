'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  Check,
  ChevronDown,
  Heart,
  Layers,
  MessageSquare,
  QrCode,
  Sliders,
  Users,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { TemplatePreviewVisual } from '@/components/TemplatePreviewVisual';
import {
  EVENT_CATEGORIES,
  FAQ_ITEMS,
  HOW_IT_WORKS_STEPS,
  TESTIMONIALS,
} from '@/config/app';
import { PRICING_CONFIG } from '@/config/pricing';
import { TEMPLATES } from '@/data/templates';
import { useDiginviData } from '@/hooks/useDiginviData';
import { createInvitationFromTemplate } from '@/services/invitationService';

const CORE_FEATURES = [
  { id: 'builder', icon: Sliders, title: 'Invitation Builder', tag: 'Live Preview · Autosave' },
  { id: 'photos', icon: Camera, title: 'Share Your Moments', tag: 'Up to 10 Photos / Upload' },
  { id: 'rsvp', icon: Users, title: 'RSVP Management', tag: 'Attendance · CSV Export' },
  { id: 'guestbook', icon: MessageSquare, title: 'Digital Guestbook', tag: 'Wishes · Moderation' },
  { id: 'sections', icon: Layers, title: 'Section Manager', tag: '14 Editable Sections' },
  { id: 'qr', icon: QrCode, title: 'QR & Export Suite', tag: 'PNG · HTML · PDF' },
];

export function HomePageClient() {
  const router = useRouter();
  const { favoriteIds, toggleFavorite } = useDiginviData();
  const [openFaqId, setOpenFaqId] = useState<string>(FAQ_ITEMS[0].id);
  const [creatingId, setCreatingId] = useState<string | null>(null);

  const featuredTemplates = TEMPLATES.slice(0, 6);
  const heroPrimary = TEMPLATES[0];
  const heroSecondary = TEMPLATES[3];
  const heroTertiary = TEMPLATES[2];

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

      <main className="flex-1">
        {/* Hero Section — Invitation Visuals as Focal Carrier */}
        <section className="border-b border-[#E7E5E4] bg-[#FFFFFF]">
          <div className="max-w-[1280px] mx-auto px-6 py-16 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-between py-2">
                <div>
                  <div className="text-xs font-medium tracking-wide text-[#8B6D52]">
                    Diginvi · Digital Invitation Platform
                  </div>
                  <h1 className="mt-5 text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight text-[#1C1917] leading-[1.06] [text-wrap:balance]">
                    Create. Personalize. Celebrate.
                  </h1>
                </div>

                <div className="mt-10 space-y-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href="/builder/new"
                      className="inline-flex items-center justify-center gap-2 h-12 px-6 text-sm font-medium bg-[#1C1917] text-[#FFFFFF] hover:bg-[#5C4B3E] transition-colors whitespace-nowrap shrink-0"
                    >
                      Create Invitation
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/templates"
                      className="inline-flex items-center justify-center h-12 px-6 text-sm font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4] transition-colors whitespace-nowrap shrink-0"
                    >
                      Explore Templates
                    </Link>
                  </div>

                  <div className="pt-6 border-t border-[#E7E5E4] grid grid-cols-3 gap-4">
                    <div>
                      <div className="text-2xl font-bold tabular-nums text-[#1C1917]">12</div>
                      <div className="text-xs text-[#7A7067] mt-1">Templates</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold tabular-nums text-[#1C1917]">14</div>
                      <div className="text-xs text-[#7A7067] mt-1">Sections</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold tabular-nums text-[#1C1917]">10</div>
                      <div className="text-xs text-[#7A7067] mt-1">Photos / Upload</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Hero Visual Showcase — Three Distinct Live Invitation Templates */}
              <div className="lg:col-span-7 grid grid-cols-12 gap-4 items-stretch">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                  className="col-span-12 sm:col-span-7 flex flex-col justify-between"
                >
                  <TemplatePreviewVisual template={heroPrimary} />
                  <div className="mt-3 flex items-center justify-between text-xs text-[#7A7067]">
                    <span>{heroPrimary.name} · {heroPrimary.category}</span>
                    <Link
                      href="/i/alisha-raka?to=Rifqi"
                      className="inline-flex items-center gap-1 font-medium text-[#1C1917] hover:text-[#8B6D52] transition-colors"
                    >
                      Live Demo
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </motion.div>

                <div className="col-span-12 sm:col-span-5 grid grid-rows-2 gap-4">
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.08 }}
                    className="h-[182px] overflow-hidden"
                  >
                    <Link href={`/templates/${heroSecondary.slug}`} className="block h-full">
                      <TemplatePreviewVisual template={heroSecondary} compact />
                    </Link>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.14 }}
                    className="h-[182px] overflow-hidden"
                  >
                    <Link href={`/templates/${heroTertiary.slug}`} className="block h-full">
                      <TemplatePreviewVisual template={heroTertiary} compact />
                    </Link>
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Event Categories */}
        <section className="border-b border-[#E7E5E4] bg-[#F5F5F4]">
          <div className="max-w-[1280px] mx-auto px-6 py-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold tracking-tight text-[#1C1917]">
                Event Categories
              </h2>
              <Link
                href="/templates"
                className="text-sm font-medium text-[#5C4B3E] hover:text-[#1C1917] inline-flex items-center gap-1"
              >
                All Templates
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
              {EVENT_CATEGORIES.map((category) => (
                <Link
                  key={category}
                  href={`/templates?category=${encodeURIComponent(category)}`}
                  className="bg-[#FFFFFF] border border-[#E7E5E4] px-4 py-3.5 text-sm font-medium text-[#1C1917] hover:border-[#8B6D52] hover:text-[#5C4B3E] transition-colors text-center truncate"
                >
                  {category}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Templates */}
        <section className="border-b border-[#E7E5E4] bg-[#FFFFFF]">
          <div className="max-w-[1280px] mx-auto px-6 py-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <h2 className="text-3xl font-bold tracking-tight text-[#1C1917]">
                Featured Templates
              </h2>
              <Link
                href="/templates"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#1C1917] hover:text-[#8B6D52] transition-colors"
              >
                Explore All 12 Templates
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredTemplates.map((template) => {
                const isFav = favoriteIds.includes(template.id);
                return (
                  <article
                    key={template.id}
                    className="group flex flex-col bg-[#FFFFFF]"
                  >
                    <Link href={`/templates/${template.slug}`} className="block">
                      <TemplatePreviewVisual template={template} compact />
                    </Link>

                    <div className="pt-4 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          href={`/templates/${template.slug}`}
                          className="text-base font-semibold text-[#1C1917] hover:text-[#8B6D52] transition-colors block truncate"
                        >
                          {template.name}
                        </Link>
                        <div className="mt-1 text-xs text-[#7A7067] flex items-center gap-2">
                          <span>{template.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{template.style}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-[#1C1917]">
                            {template.tier === 'free' ? 'Free' : `$${template.price}`}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleFavorite(template.id)}
                        className="w-9 h-9 inline-flex items-center justify-center border border-[#E7E5E4] text-[#7A7067] hover:text-[#B45F46] hover:border-[#B45F46] transition-colors shrink-0"
                        aria-label={`Favorite ${template.name}`}
                      >
                        <Heart
                          className="w-4 h-4"
                          fill={isFav ? '#B45F46' : 'none'}
                          stroke={isFav ? '#B45F46' : 'currentColor'}
                        />
                      </button>
                    </div>

                    <div className="mt-4 pt-4 border-t border-[#F5F5F4] grid grid-cols-2 gap-2">
                      <Link
                        href={`/templates/${template.slug}`}
                        className="inline-flex items-center justify-center h-10 text-xs font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4] transition-colors"
                      >
                        Preview
                      </Link>
                      <button
                        type="button"
                        disabled={creatingId === template.id}
                        onClick={() => handleUseTemplate(template.id)}
                        className="inline-flex items-center justify-center h-10 text-xs font-medium bg-[#1C1917] text-[#FFFFFF] hover:bg-[#5C4B3E] transition-colors disabled:opacity-60"
                      >
                        {creatingId === template.id ? 'Creating...' : 'Use Template'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Features — Asymmetric Architectural Grid */}
        <section id="features" className="border-b border-[#E7E5E4] bg-[#F5F5F4]">
          <div className="max-w-[1280px] mx-auto px-6 py-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <h2 className="text-3xl font-bold tracking-tight text-[#1C1917]">
                Platform Capabilities
              </h2>
              <Link
                href="/dashboard"
                className="text-sm font-medium text-[#5C4B3E] hover:text-[#1C1917] inline-flex items-center gap-1"
              >
                Open Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {CORE_FEATURES.map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.id}
                    className={`bg-[#FFFFFF] border border-[#E7E5E4] p-7 flex flex-col justify-between ${
                      idx === 1 ? 'lg:bg-[#1C1917] lg:text-[#FFFFFF] lg:border-[#1C1917]' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Icon
                        className={`w-5 h-5 ${
                          idx === 1 ? 'text-[#A6866A]' : 'text-[#8B6D52]'
                        }`}
                        strokeWidth={1.75}
                      />
                      <span
                        className={`text-xs font-medium tabular-nums ${
                          idx === 1 ? 'text-[#A8A29E]' : 'text-[#8A7F75]'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                    </div>

                    <div className="mt-10">
                      <h3
                        className={`text-xl font-semibold tracking-tight ${
                          idx === 1 ? 'text-[#FFFFFF]' : 'text-[#1C1917]'
                        }`}
                      >
                        {feat.title}
                      </h3>
                      <div
                        className={`mt-2 text-xs ${
                          idx === 1 ? 'text-[#D6D3D1]' : 'text-[#7A7067]'
                        }`}
                      >
                        {feat.tag}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="border-b border-[#E7E5E4] bg-[#FFFFFF]">
          <div className="max-w-[1280px] mx-auto px-6 py-20">
            <h2 className="text-3xl font-bold tracking-tight text-[#1C1917] mb-10">
              How It Works
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 border-t border-l border-[#E7E5E4]">
              {HOW_IT_WORKS_STEPS.map((step) => (
                <div
                  key={step.number}
                  className="p-6 border-r border-b border-[#E7E5E4] bg-[#FFFFFF] flex flex-col justify-between min-h-[140px]"
                >
                  <div className="text-xs font-semibold tabular-nums text-[#8B6D52]">
                    {step.number}
                  </div>
                  <div className="text-base font-semibold tracking-tight text-[#1C1917] mt-6">
                    {step.title}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="border-b border-[#E7E5E4] bg-[#F5F5F4]">
          <div className="max-w-[1280px] mx-auto px-6 py-20">
            <h2 className="text-3xl font-bold tracking-tight text-[#1C1917] mb-10">
              Event Hosts
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#FFFFFF] border border-[#E7E5E4] p-7 flex flex-col justify-between"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#8B6D52] tabular-nums">
                      {item.metric}
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-[#1C1917]">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#F5F5F4]">
                    <div className="text-sm font-semibold text-[#1C1917]">
                      {item.name}
                    </div>
                    <div className="text-xs text-[#7A7067] mt-0.5">{item.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="border-b border-[#E7E5E4] bg-[#FFFFFF]">
          <div className="max-w-[1280px] mx-auto px-6 py-20">
            <h2 className="text-3xl font-bold tracking-tight text-[#1C1917] mb-10">
              Pricing
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
              {(['free', 'premium'] as const).map((tierKey) => {
                const plan = PRICING_CONFIG[tierKey];
                const isPremium = tierKey === 'premium';
                return (
                  <div
                    key={plan.id}
                    className={`p-8 border flex flex-col justify-between ${
                      isPremium
                        ? 'bg-[#1C1917] text-[#FFFFFF] border-[#1C1917]'
                        : 'bg-[#FFFFFF] text-[#1C1917] border-[#E7E5E4]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold tracking-tight">
                          {plan.name}
                        </h3>
                        <span
                          className={`text-xs font-medium ${
                            isPremium ? 'text-[#A6866A]' : 'text-[#7A7067]'
                          }`}
                        >
                          {plan.billingCycle}
                        </span>
                      </div>

                      <div className="mt-6 text-4xl font-bold tabular-nums tracking-tight">
                        {plan.priceLabel}
                      </div>

                      <ul className="mt-8 space-y-3 border-t border-current/15 pt-6">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-center gap-3 text-sm">
                            <Check
                              className={`w-4 h-4 shrink-0 ${
                                isPremium ? 'text-[#A6866A]' : 'text-[#8B6D52]'
                              }`}
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      href="/builder/new"
                      className={`mt-8 inline-flex items-center justify-center h-11 text-sm font-medium transition-colors ${
                        isPremium
                          ? 'bg-[#FFFFFF] text-[#1C1917] hover:bg-[#E7E5E4]'
                          : 'bg-[#1C1917] text-[#FFFFFF] hover:bg-[#5C4B3E]'
                      }`}
                    >
                      {isPremium ? 'Start Premium' : 'Start Free'}
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="bg-[#FFFFFF]">
          <div className="max-w-[1280px] mx-auto px-6 py-20">
            <h2 className="text-3xl font-bold tracking-tight text-[#1C1917] mb-10">
              FAQ
            </h2>

            <div className="max-w-3xl divide-y divide-[#E7E5E4] border-t border-b border-[#E7E5E4]">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                      className="w-full py-5 flex items-center justify-between gap-4 text-left"
                      aria-expanded={isOpen}
                    >
                      <span className="text-base font-semibold text-[#1C1917]">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#7A7067] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.16 }}
                        className="pb-5 text-sm text-[#5C4B3E] leading-relaxed"
                      >
                        {item.answer}
                      </motion.div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
