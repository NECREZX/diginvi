import { Suspense } from 'react';
import { TemplateGalleryClient } from '@/features/templates/TemplateGalleryClient';

export default function TemplatesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFFFFF]" />}>
      <TemplateGalleryClient />
    </Suspense>
  );
}
