import { notFound } from 'next/navigation';
import { getTemplateBySlug } from '@/data/templates';
import { TemplateDetailClient } from '@/features/templates/TemplateDetailClient';

export default async function TemplateDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const template = getTemplateBySlug(slug);
  if (!template) {
    notFound();
  }
  return <TemplateDetailClient template={template} />;
}
