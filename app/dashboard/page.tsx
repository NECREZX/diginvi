import { Suspense } from 'react';
import { DashboardClient } from '@/features/dashboard/DashboardClient';

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFFFFF]" />}>
      <DashboardClient />
    </Suspense>
  );
}
