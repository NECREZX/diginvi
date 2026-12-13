'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Archive,
  Camera,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  Heart,
  LayoutDashboard,
  LayoutGrid,
  Menu,
  Plus,
  Search,
  Settings,
  Share2,
  SlidersHorizontal,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { storageAdapter } from '@/adapters/indexedDbAdapter';
import { TemplatePreviewVisual } from '@/components/TemplatePreviewVisual';
import { TEMPLATES } from '@/data/templates';
import { useDiginviData } from '@/hooks/useDiginviData';
import { exportRsvpCsv } from '@/services/exportService';
import {
  createInvitationFromTemplate,
  duplicateInvitation,
} from '@/services/invitationService';
import { Invitation, InvitationStatus } from '@/types';
import { PublishShareModal } from '@/features/publishing/PublishShareModal';
import { InvitationManageModal } from './InvitationManageModal';
import { PhotoGalleryTab } from './PhotoGalleryTab';
import { SettingsTab } from './SettingsTab';

type DashboardTab =
  | 'overview'
  | 'invitations'
  | 'favorites'
  | 'photos'
  | 'settings';

export function DashboardClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get('tab') as DashboardTab) || 'overview';

  const {
    loading,
    invitations,
    rsvps,
    wishes,
    photos,
    activities,
    favoriteIds,
    settings,
    stats,
    refresh,
    toggleFavorite,
    updateSettings,
    resetDemoData,
  } = useDiginviData();

  const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [invSearch, setInvSearch] = useState('');
  const [invStatusFilter, setInvStatusFilter] = useState<'all' | InvitationStatus>('all');
  const [shareInvitation, setShareInvitation] = useState<Invitation | null>(null);
  const [manageInvitation, setManageInvitation] = useState<Invitation | null>(null);

  const totalViews = useMemo(
    () => invitations.reduce((sum, inv) => sum + (inv.views || 0), 0),
    [invitations]
  );

  const totalGuests = useMemo(
    () =>
      rsvps
        .filter((r) => r.status === 'attending')
        .reduce((sum, r) => sum + r.guestCount, 0),
    [rsvps]
  );

  const rsvpBreakdown = useMemo(() => {
    const attending = rsvps.filter((r) => r.status === 'attending').length;
    const maybe = rsvps.filter((r) => r.status === 'maybe').length;
    const declined = rsvps.filter((r) => r.status === 'not_attending').length;
    const total = Math.max(1, rsvps.length);
    return {
      attending,
      maybe,
      declined,
      attendingPct: Math.round((attending / total) * 100),
      maybePct: Math.round((maybe / total) * 100),
      declinedPct: Math.round((declined / total) * 100),
    };
  }, [rsvps]);

  const filteredInvitations = useMemo(() => {
    const q = invSearch.trim().toLowerCase();
    return invitations.filter((inv) => {
      if (invStatusFilter !== 'all' && inv.status !== invStatusFilter) return false;
      if (
        q &&
        !inv.eventName.toLowerCase().includes(q) &&
        !inv.eventCategory.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [invitations, invSearch, invStatusFilter]);

  const favoriteTemplates = useMemo(
    () => TEMPLATES.filter((t) => favoriteIds.includes(t.id)),
    [favoriteIds]
  );

  const handleDuplicate = async (inv: Invitation) => {
    await duplicateInvitation(inv);
    await refresh();
  };

  const handleDelete = async (id: string) => {
    await storageAdapter.deleteInvitation(id);
    await refresh();
  };

  const handleStatusChange = async (inv: Invitation, status: InvitationStatus) => {
    await storageAdapter.saveInvitation({
      ...inv,
      status,
      publishedAt: status === 'published' ? new Date().toISOString() : inv.publishedAt,
    });
    await refresh();
  };

  const handleUseFavoriteTemplate = async (templateId: string) => {
    const inv = await createInvitationFromTemplate(templateId);
    router.push(`/builder/${inv.id}`);
  };

  const navItems: {
    id: DashboardTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'invitations', label: 'My Invitations', icon: FileText, count: invitations.length },
    { id: 'favorites', label: 'Favorites', icon: Heart, count: favoriteIds.length },
    { id: 'photos', label: 'Photo Gallery', icon: Camera, count: photos.length },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const renderSidebar = () => (
    <div className="h-full flex flex-col bg-[#F5F5F4] border-r border-[#E7E5E4]">
      <div className="h-16 px-6 border-b border-[#E7E5E4] flex items-center justify-between">
        <Link href="/" className="text-lg font-bold tracking-tight text-[#1C1917]">
          Diginvi
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden w-8 h-8 inline-flex items-center justify-center text-[#7A7067]"
          aria-label="Close Sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4">
        <Link
          href="/builder/new"
          className="w-full h-10 px-4 inline-flex items-center justify-center gap-2 text-xs font-medium bg-[#1C1917] text-[#FFFFFF] hover:bg-[#5C4B3E] transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create Invitation
        </Link>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full h-10 px-3 flex items-center justify-between text-sm font-medium transition-colors ${
                active
                  ? 'bg-[#FFFFFF] text-[#1C1917] border border-[#E7E5E4]'
                  : 'text-[#7A7067] hover:text-[#1C1917] hover:bg-[#FFFFFF]/60'
              }`}
            >
              <span className="inline-flex items-center gap-2.5 truncate">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.count === 'number' && (
                <span className="text-xs tabular-nums text-[#8A7F75]">
                  {item.count}
                </span>
              )}
            </button>
          );
        })}

        <Link
          href="/templates"
          className="w-full h-10 px-3 flex items-center gap-2.5 text-sm font-medium text-[#7A7067] hover:text-[#1C1917] hover:bg-[#FFFFFF]/60 transition-colors"
        >
          <LayoutGrid className="w-4 h-4 shrink-0" />
          <span>Templates</span>
        </Link>
      </nav>

      <div className="p-4 border-t border-[#E7E5E4] text-xs">
        <div className="font-semibold text-[#1C1917] truncate">
          {settings.profile.fullName}
        </div>
        <div className="text-[#7A7067] mt-0.5 truncate">
          {settings.account.plan === 'premium' ? 'Premium Plan' : 'Free Plan'}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#1C1917] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[260px] shrink-0 sticky top-0 h-screen">
        {renderSidebar()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#1C1917]/50 flex"
          onClick={() => setSidebarOpen(false)}
        >
          <div
            className="w-[260px] h-full"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebar()}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract for Workspace */}
        <header className="sticky top-0 z-30 h-16 px-6 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#E7E5E4] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-9 h-9 inline-flex items-center justify-center border border-[#E7E5E4] text-[#1C1917]"
              aria-label="Open Navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-sm font-medium text-[#7A7067] truncate">
              Dashboard /{' '}
              <span className="text-[#1C1917] font-semibold capitalize">
                {activeTab === 'photos' ? 'Photo Gallery' : activeTab}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/i/alisha-raka?to=Rifqi"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4] whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Live Demo
            </Link>
            <Link
              href="/builder/new"
              className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-medium bg-[#1C1917] text-[#FFFFFF] hover:bg-[#5C4B3E] whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              New Invitation
            </Link>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-10 max-w-[1200px] w-full">
          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-24 bg-[#F5F5F4] border border-[#E7E5E4] animate-pulse"
                />
              ))}
            </div>
          ) : activeTab === 'overview' ? (
            <div className="space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917]">
                  Overview
                </h1>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('photos')}
                    className="h-9 px-3.5 text-xs font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4]"
                  >
                    Photo Gallery
                  </button>
                  <button
                    type="button"
                    onClick={() => exportRsvpCsv(rsvps, 'diginvi-all-rsvp.csv')}
                    className="h-9 px-3.5 inline-flex items-center gap-1.5 text-xs font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export RSVP CSV
                  </button>
                </div>
              </div>

              {/* 6 Key Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 border-t border-l border-[#E7E5E4]">
                {[
                  { label: 'Total Invitations', value: invitations.length },
                  { label: 'Total Views', value: totalViews },
                  { label: 'Total RSVP', value: rsvps.length },
                  { label: 'Total Guests', value: totalGuests },
                  { label: 'Total Wishes', value: wishes.length },
                  { label: 'Total Guest Photos', value: photos.length },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="p-5 border-r border-b border-[#E7E5E4] bg-[#FFFFFF]"
                  >
                    <div className="text-2xl font-bold tabular-nums text-[#1C1917]">
                      {metric.value.toLocaleString()}
                    </div>
                    <div className="mt-1.5 text-xs text-[#7A7067]">
                      {metric.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Attendance Visualization + Quick Actions */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 border border-[#E7E5E4] p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold text-[#1C1917]">
                      Guest Attendance
                    </h2>
                    <span className="text-xs tabular-nums text-[#7A7067]">
                      {rsvps.length} Responses
                    </span>
                  </div>

                  <div className="w-full h-3 bg-[#F5F5F4] flex overflow-hidden">
                    <div
                      className="h-full bg-[#1C1917]"
                      style={{ width: `${rsvpBreakdown.attendingPct}%` }}
                    />
                    <div
                      className="h-full bg-[#8B6D52]"
                      style={{ width: `${rsvpBreakdown.maybePct}%` }}
                    />
                    <div
                      className="h-full bg-[#D6D3D1]"
                      style={{ width: `${rsvpBreakdown.declinedPct}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4 pt-2">
                    <div>
                      <div className="text-xs text-[#7A7067]">Attending</div>
                      <div className="mt-1 text-lg font-bold tabular-nums text-[#1C1917]">
                        {rsvpBreakdown.attending} ({rsvpBreakdown.attendingPct}%)
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#7A7067]">Maybe</div>
                      <div className="mt-1 text-lg font-bold tabular-nums text-[#8B6D52]">
                        {rsvpBreakdown.maybe} ({rsvpBreakdown.maybePct}%)
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#7A7067]">Not Attending</div>
                      <div className="mt-1 text-lg font-bold tabular-nums text-[#7A7067]">
                        {rsvpBreakdown.declined} ({rsvpBreakdown.declinedPct}%)
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 border border-[#E7E5E4] p-6 flex flex-col justify-between">
                  <h2 className="text-base font-semibold text-[#1C1917]">
                    Quick Actions
                  </h2>
                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <Link
                      href="/builder/new"
                      className="h-11 px-3 inline-flex items-center justify-center gap-1.5 text-xs font-medium bg-[#1C1917] text-[#FFFFFF] hover:bg-[#5C4B3E]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Create Invitation
                    </Link>
                    <Link
                      href="/templates"
                      className="h-11 px-3 inline-flex items-center justify-center gap-1.5 text-xs font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4]"
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      Templates
                    </Link>
                    <button
                      type="button"
                      onClick={() => setActiveTab('photos')}
                      className="h-11 px-3 inline-flex items-center justify-center gap-1.5 text-xs font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4]"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      Review Photos
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('invitations')}
                      className="h-11 px-3 inline-flex items-center justify-center gap-1.5 text-xs font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4]"
                    >
                      <Users className="w-3.5 h-3.5" />
                      Manage RSVPs
                    </button>
                  </div>
                </div>
              </div>

              {/* Recent Invitations & Recent Activities */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 border border-[#E7E5E4]">
                  <div className="px-6 py-4 border-b border-[#E7E5E4] flex items-center justify-between">
                    <h2 className="text-base font-semibold text-[#1C1917]">
                      Recent Invitations
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('invitations')}
                      className="text-xs font-medium text-[#8B6D52] hover:text-[#1C1917]"
                    >
                      View All
                    </button>
                  </div>
                  <div className="divide-y divide-[#E7E5E4]">
                    {invitations.slice(0, 4).map((inv) => (
                      <div
                        key={inv.id}
                        className="px-6 py-4 flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#1C1917] truncate">
                            {inv.eventName}
                          </div>
                          <div className="text-xs text-[#7A7067] mt-0.5 flex items-center gap-2">
                            <span>{inv.eventCategory}</span>
                            <span>·</span>
                            <span className="capitalize font-medium text-[#5C4B3E]">
                              {inv.status}
                            </span>
                            <span>·</span>
                            <span className="tabular-nums">{inv.views} views</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <Link
                            href={`/builder/${inv.id}`}
                            className="h-8 px-3 inline-flex items-center text-xs font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4]"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => setShareInvitation(inv)}
                            className="h-8 px-3 inline-flex items-center text-xs font-medium bg-[#1C1917] text-[#FFFFFF]"
                          >
                            Share
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 border border-[#E7E5E4]">
                  <div className="px-6 py-4 border-b border-[#E7E5E4]">
                    <h2 className="text-base font-semibold text-[#1C1917]">
                      Recent Activities
                    </h2>
                  </div>
                  <div className="divide-y divide-[#E7E5E4]">
                    {activities.slice(0, 6).map((act) => (
                      <div key={act.id} className="px-6 py-3.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#1C1917] truncate">
                            {act.title}
                          </span>
                          <span className="text-[#7A7067] tabular-nums shrink-0">
                            {new Date(act.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-[#7A7067] truncate">
                          {act.actor} · {act.invitationName}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : activeTab === 'invitations' ? (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917]">
                  My Invitations
                </h1>
                <Link
                  href="/builder/new"
                  className="h-10 px-5 inline-flex items-center gap-2 text-xs font-medium bg-[#1C1917] text-[#FFFFFF] hover:bg-[#5C4B3E] self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  Create Invitation
                </Link>
              </div>

              {/* Search & Status Filter */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-7 relative">
                  <Search className="w-4 h-4 text-[#7A7067] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={invSearch}
                    onChange={(e) => setInvSearch(e.target.value)}
                    placeholder="Search invitations"
                    className="w-full h-10 pl-9 pr-3 text-sm border border-[#E7E5E4] bg-[#FFFFFF]"
                  />
                </div>
                <div className="sm:col-span-5 grid grid-cols-4 h-10 p-0.5 bg-[#F5F5F4] border border-[#E7E5E4]">
                  {(['all', 'published', 'draft', 'archived'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setInvStatusFilter(st)}
                      className={`text-xs font-medium capitalize ${
                        invStatusFilter === st
                          ? 'bg-[#FFFFFF] text-[#1C1917]'
                          : 'text-[#7A7067]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Invitations List */}
              {filteredInvitations.length === 0 ? (
                <div className="py-16 text-center border border-[#E7E5E4]">
                  <div className="text-sm font-semibold text-[#1C1917]">
                    No Invitations Found
                  </div>
                  <Link
                    href="/builder/new"
                    className="mt-4 inline-flex items-center h-10 px-5 text-xs font-medium bg-[#1C1917] text-[#FFFFFF]"
                  >
                    Create Invitation
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-[#E7E5E4] border border-[#E7E5E4]">
                  {filteredInvitations.map((inv) => {
                    const invRsvpCount = rsvps.filter((r) => r.invitationId === inv.id).length;
                    const invPhotoCount = photos.filter((p) => p.invitationId === inv.id).length;
                    return (
                      <div
                        key={inv.id}
                        className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#FFFFFF] hover:bg-[#F5F5F4]/40 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-base font-semibold text-[#1C1917] truncate">
                            {inv.eventName}
                          </div>
                          <div className="mt-1 text-xs text-[#7A7067] flex flex-wrap items-center gap-2">
                            <span>{inv.eventCategory}</span>
                            <span>·</span>
                            <span className="capitalize font-semibold text-[#8B6D52]">
                              {inv.status}
                            </span>
                            <span>·</span>
                            <span className="tabular-nums">{inv.eventDate}</span>
                            <span>·</span>
                            <span className="tabular-nums">{inv.views} Views</span>
                            <span>·</span>
                            <span className="tabular-nums">{invRsvpCount} RSVP</span>
                            <span>·</span>
                            <span className="tabular-nums">{invPhotoCount} Photos</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <Link
                            href={`/i/${inv.slug}?to=Rifqi`}
                            target="_blank"
                            className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4]"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            Preview
                          </Link>
                          <Link
                            href={`/builder/${inv.id}`}
                            className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium bg-[#1C1917] text-[#FFFFFF] hover:bg-[#5C4B3E]"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => setManageInvitation(inv)}
                            className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4]"
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5" />
                            Manage
                          </button>
                          <button
                            type="button"
                            onClick={() => setShareInvitation(inv)}
                            className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4]"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            Share
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(inv)}
                            className="w-9 h-9 inline-flex items-center justify-center border border-[#E7E5E4] text-[#7A7067] hover:text-[#1C1917]"
                            title="Duplicate"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleStatusChange(
                                inv,
                                inv.status === 'archived' ? 'draft' : 'archived'
                              )
                            }
                            className="w-9 h-9 inline-flex items-center justify-center border border-[#E7E5E4] text-[#7A7067] hover:text-[#1C1917]"
                            title={inv.status === 'archived' ? 'Restore to Draft' : 'Archive'}
                          >
                            <Archive className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(inv.id)}
                            className="w-9 h-9 inline-flex items-center justify-center border border-[#E7E5E4] text-[#7A7067] hover:text-[#B45F46]"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : activeTab === 'favorites' ? (
            <div className="space-y-6">
              <div className="flex items-end justify-between">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917]">
                  Favorites
                </h1>
                <Link
                  href="/templates"
                  className="text-xs font-medium text-[#8B6D52] hover:text-[#1C1917]"
                >
                  Browse Templates
                </Link>
              </div>

              {favoriteTemplates.length === 0 ? (
                <div className="py-16 text-center border border-[#E7E5E4] text-sm text-[#7A7067]">
                  No Favorite Templates
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {favoriteTemplates.map((tpl) => (
                    <article key={tpl.id} className="border border-[#E7E5E4] p-4 flex flex-col">
                      <TemplatePreviewVisual template={tpl} compact />
                      <div className="pt-4 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#1C1917] truncate">
                            {tpl.name}
                          </div>
                          <div className="text-xs text-[#7A7067]">
                            {tpl.category} · {tpl.style}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(tpl.id)}
                          className="text-xs text-[#B45F46] hover:underline shrink-0"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <Link
                          href={`/templates/${tpl.slug}`}
                          className="h-9 inline-flex items-center justify-center text-xs font-medium border border-[#E7E5E4] text-[#1C1917]"
                        >
                          Preview
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleUseFavoriteTemplate(tpl.id)}
                          className="h-9 inline-flex items-center justify-center text-xs font-medium bg-[#1C1917] text-[#FFFFFF]"
                        >
                          Use Template
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          ) : activeTab === 'photos' ? (
            <PhotoGalleryTab
              invitations={invitations}
              photos={photos}
              onChanged={refresh}
            />
          ) : (
            <SettingsTab
              settings={settings}
              stats={stats}
              onSave={updateSettings}
              onResetDemo={resetDemoData}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <PublishShareModal
        open={Boolean(shareInvitation)}
        onClose={() => setShareInvitation(null)}
        invitation={shareInvitation}
        onUpdated={(updated) => {
          setShareInvitation(updated);
          refresh();
        }}
      />

      <InvitationManageModal
        open={Boolean(manageInvitation)}
        onClose={() => setManageInvitation(null)}
        invitation={manageInvitation}
        rsvps={rsvps}
        wishes={wishes}
        onChanged={refresh}
      />
    </div>
  );
}
