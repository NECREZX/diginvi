import { Suspense } from 'react';
import { PublicInvitationClient } from '@/features/invitation/PublicInvitationClient';

export default async function PublicInvitationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFFFFF]" />}>
      <PublicInvitationClient slug={slug} />
    </Suspense>
  );
}
