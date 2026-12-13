import { InvitationBuilderClient } from '@/features/builder/InvitationBuilderClient';

export default async function BuilderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <InvitationBuilderClient invitationId={id} />;
}
