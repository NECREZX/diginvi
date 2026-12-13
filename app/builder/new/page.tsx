'use client';

import { Suspense, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createInvitationFromTemplate } from '@/services/invitationService';

function CreateNewInvitationRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateId = searchParams.get('template') || undefined;
  const createdRef = useRef(false);

  useEffect(() => {
    if (createdRef.current) return;
    createdRef.current = true;
    createInvitationFromTemplate(templateId).then((inv) => {
      router.replace(`/builder/${inv.id}`);
    });
  }, [router, templateId]);

  return (
    <div className="min-h-screen bg-[#FFFFFF] flex items-center justify-center text-sm text-[#7A7067]">
      Preparing Invitation Builder
    </div>
  );
}

export default function BuilderNewPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFFFFF]" />}>
      <CreateNewInvitationRedirect />
    </Suspense>
  );
}
