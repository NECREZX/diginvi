'use client';

import { useMemo, useState } from 'react';
import { Check, Download, EyeOff, Search, Trash2 } from 'lucide-react';
import { Modal } from '@/components/Modal';
import { storageAdapter } from '@/adapters/indexedDbAdapter';
import { exportRsvpCsv } from '@/services/exportService';
import { GuestbookEntry, Invitation, RsvpEntry } from '@/types';

interface InvitationManageModalProps {
  open: boolean;
  onClose: () => void;
  invitation: Invitation | null;
  rsvps: RsvpEntry[];
  wishes: GuestbookEntry[];
  onChanged: () => void;
}

export function InvitationManageModal({
  open,
  onClose,
  invitation,
  rsvps,
  wishes,
  onChanged,
}: InvitationManageModalProps) {
  const [tab, setTab] = useState<'rsvp' | 'guestbook'>('rsvp');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'attending' | 'maybe' | 'not_attending'>('all');

  const invRsvps = useMemo(
    () => (invitation ? rsvps.filter((r) => r.invitationId === invitation.id) : []),
    [invitation, rsvps]
  );

  const invWishes = useMemo(
    () => (invitation ? wishes.filter((w) => w.invitationId === invitation.id) : []),
    [invitation, wishes]
  );

  const filteredRsvps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invRsvps.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (q && !r.guestName.toLowerCase().includes(q) && !r.message.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [invRsvps, search, statusFilter]);

  const filteredWishes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invWishes.filter(
      (w) => !q || w.guestName.toLowerCase().includes(q) || w.wishes.toLowerCase().includes(q)
    );
  }, [invWishes, search]);

  if (!invitation) return null;

  const attendingCount = invRsvps.filter((r) => r.status === 'attending').length;
  const maybeCount = invRsvps.filter((r) => r.status === 'maybe').length;
  const notAttendingCount = invRsvps.filter((r) => r.status === 'not_attending').length;
  const totalGuests = invRsvps
    .filter((r) => r.status === 'attending')
    .reduce((acc, r) => acc + r.guestCount, 0);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Manage · ${invitation.eventName}`}
      maxWidthClass="max-w-4xl"
    >
      <div className="space-y-6">
        {/* Segmented Switch */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E5E4] pb-4">
          <div className="inline-flex p-1 bg-[#F5F5F4] border border-[#E7E5E4]">
            <button
              type="button"
              onClick={() => {
                setTab('rsvp');
                setSearch('');
              }}
              className={`px-4 py-1.5 text-xs font-medium ${
                tab === 'rsvp' ? 'bg-[#FFFFFF] text-[#1C1917]' : 'text-[#7A7067]'
              }`}
            >
              RSVP ({invRsvps.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('guestbook');
                setSearch('');
              }}
              className={`px-4 py-1.5 text-xs font-medium ${
                tab === 'guestbook' ? 'bg-[#FFFFFF] text-[#1C1917]' : 'text-[#7A7067]'
              }`}
            >
              Digital Guestbook ({invWishes.length})
            </button>
          </div>

          {tab === 'rsvp' && (
            <button
              type="button"
              onClick={() => exportRsvpCsv(invRsvps, `${invitation.slug}-rsvp.csv`)}
              className="h-9 px-4 inline-flex items-center gap-2 text-xs font-medium bg-[#1C1917] text-[#FFFFFF] hover:bg-[#5C4B3E]"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          )}
        </div>

        {tab === 'rsvp' ? (
          <div className="space-y-5">
            {/* RSVP Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { label: 'Total RSVP', value: invRsvps.length },
                { label: 'Attending', value: attendingCount },
                { label: 'Maybe', value: maybeCount },
                { label: 'Not Attending', value: notAttendingCount },
                { label: 'Confirmed Guests', value: totalGuests },
              ].map((stat) => (
                <div key={stat.label} className="p-4 border border-[#E7E5E4] bg-[#F5F5F4]">
                  <div className="text-xl font-bold tabular-nums text-[#1C1917]">
                    {stat.value}
                  </div>
                  <div className="text-[11px] text-[#7A7067] mt-1">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-8 relative">
                <Search className="w-4 h-4 text-[#7A7067] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search guest"
                  className="w-full h-10 pl-9 pr-3 text-sm border border-[#E7E5E4] bg-[#FFFFFF]"
                />
              </div>
              <div className="sm:col-span-4">
                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as typeof statusFilter)
                  }
                  className="w-full h-10 px-3 text-sm border border-[#E7E5E4] bg-[#FFFFFF]"
                >
                  <option value="all">All Status</option>
                  <option value="attending">Attending</option>
                  <option value="maybe">Maybe</option>
                  <option value="not_attending">Not Attending</option>
                </select>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto border border-[#E7E5E4]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E7E5E4] bg-[#F5F5F4] text-xs font-semibold text-[#5C4B3E]">
                    <th className="py-2.5 px-4">Guest Name</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4 text-right">Guests</th>
                    <th className="py-2.5 px-4">WhatsApp</th>
                    <th className="py-2.5 px-4">Message</th>
                    <th className="py-2.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E5E4] text-xs">
                  {filteredRsvps.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-[#7A7067]">
                        No RSVP Entries
                      </td>
                    </tr>
                  ) : (
                    filteredRsvps.map((r) => (
                      <tr key={r.id} className="hover:bg-[#F5F5F4]/50">
                        <td className="py-3 px-4 font-medium text-[#1C1917] whitespace-nowrap">
                          {r.guestName}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap capitalize text-[#5C4B3E]">
                          {r.status.replace('_', ' ')}
                        </td>
                        <td className="py-3 px-4 text-right tabular-nums font-medium">
                          {r.guestCount}
                        </td>
                        <td className="py-3 px-4 tabular-nums text-[#7A7067] whitespace-nowrap">
                          {r.whatsappNumber}
                        </td>
                        <td className="py-3 px-4 text-[#7A7067] max-w-[200px] truncate">
                          {r.message || '—'}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={async () => {
                              await storageAdapter.deleteRsvp(r.id);
                              onChanged();
                            }}
                            className="p-1.5 text-[#7A7067] hover:text-[#B45F46]"
                            aria-label="Delete RSVP"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-[#7A7067] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search wishes"
                className="w-full h-10 pl-9 pr-3 text-sm border border-[#E7E5E4] bg-[#FFFFFF]"
              />
            </div>

            {filteredWishes.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#7A7067] border border-[#E7E5E4]">
                No Guestbook Entries
              </div>
            ) : (
              <div className="divide-y divide-[#E7E5E4] border border-[#E7E5E4]">
                {filteredWishes.map((w) => (
                  <div
                    key={w.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-semibold text-[#1C1917]">
                          {w.guestName}
                        </span>
                        <span className="text-[#7A7067]">·</span>
                        <span className="capitalize font-medium text-[#8B6D52]">
                          {w.status}
                        </span>
                        <span className="text-[#7A7067]">·</span>
                        <span className="text-[#7A7067] tabular-nums">
                          {new Date(w.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-[#5C4B3E]">{w.wishes}</p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {w.status !== 'approved' ? (
                        <button
                          type="button"
                          onClick={async () => {
                            await storageAdapter.updateGuestbookStatus(w.id, 'approved');
                            onChanged();
                          }}
                          className="h-8 px-3 inline-flex items-center gap-1 text-xs font-medium bg-[#1C1917] text-[#FFFFFF]"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Approve
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={async () => {
                            await storageAdapter.updateGuestbookStatus(w.id, 'hidden');
                            onChanged();
                          }}
                          className="h-8 px-3 inline-flex items-center gap-1 text-xs font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4]"
                        >
                          <EyeOff className="w-3.5 h-3.5" />
                          Hide
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          await storageAdapter.deleteGuestbookEntry(w.id);
                          onChanged();
                        }}
                        className="w-8 h-8 inline-flex items-center justify-center border border-[#E7E5E4] text-[#7A7067] hover:text-[#B45F46]"
                        aria-label="Delete Wish"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
