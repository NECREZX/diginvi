'use client';

import { useState } from 'react';
import { Check, HardDrive, RotateCcw } from 'lucide-react';
import { StorageStats, UserSettings } from '@/types';

interface SettingsTabProps {
  settings: UserSettings;
  stats: StorageStats | null;
  onSave: (next: UserSettings) => void;
  onResetDemo: () => Promise<void>;
}

export function SettingsTab({
  settings,
  stats,
  onSave,
  onResetDemo,
}: SettingsTabProps) {
  const [form, setForm] = useState<UserSettings>(settings);
  const [saved, setSaved] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const handleReset = async () => {
    setResetting(true);
    try {
      await onResetDemo();
    } finally {
      setResetting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
      <div className="flex items-end justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917]">
          Settings
        </h1>
        <button
          type="submit"
          className="h-10 px-5 inline-flex items-center gap-2 text-xs font-medium bg-[#1C1917] text-[#FFFFFF] hover:bg-[#5C4B3E]"
        >
          {saved ? <Check className="w-4 h-4" /> : null}
          {saved ? 'Saved' : 'Save Settings'}
        </button>
      </div>

      {/* Profile */}
      <section className="border border-[#E7E5E4] bg-[#FFFFFF] p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#1C1917]">Profile</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#5C4B3E] mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              value={form.profile.fullName}
              onChange={(e) =>
                setForm({
                  ...form,
                  profile: { ...form.profile, fullName: e.target.value },
                })
              }
              className="w-full h-10 px-3 text-sm border border-[#E7E5E4] bg-[#FFFFFF]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C4B3E] mb-1.5">
              Email
            </label>
            <input
              type="email"
              value={form.profile.email}
              onChange={(e) =>
                setForm({
                  ...form,
                  profile: { ...form.profile, email: e.target.value },
                })
              }
              className="w-full h-10 px-3 text-sm border border-[#E7E5E4] bg-[#FFFFFF]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C4B3E] mb-1.5">
              Organization
            </label>
            <input
              type="text"
              value={form.profile.organization}
              onChange={(e) =>
                setForm({
                  ...form,
                  profile: { ...form.profile, organization: e.target.value },
                })
              }
              className="w-full h-10 px-3 text-sm border border-[#E7E5E4] bg-[#FFFFFF]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C4B3E] mb-1.5">
              Role
            </label>
            <input
              type="text"
              value={form.profile.role}
              onChange={(e) =>
                setForm({
                  ...form,
                  profile: { ...form.profile, role: e.target.value },
                })
              }
              className="w-full h-10 px-3 text-sm border border-[#E7E5E4] bg-[#FFFFFF]"
            />
          </div>
        </div>
      </section>

      {/* Account & Appearance */}
      <section className="border border-[#E7E5E4] bg-[#FFFFFF] p-6 space-y-5">
        <h2 className="text-base font-semibold text-[#1C1917]">
          Account &amp; Appearance
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#5C4B3E] mb-1.5">
              Active Plan
            </label>
            <select
              value={form.account.plan}
              onChange={(e) =>
                setForm({
                  ...form,
                  account: {
                    ...form.account,
                    plan: e.target.value as 'free' | 'premium',
                  },
                })
              }
              className="w-full h-10 px-3 text-sm border border-[#E7E5E4] bg-[#FFFFFF]"
            >
              <option value="free">Free</option>
              <option value="premium">Premium</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5C4B3E] mb-1.5">
              Default Preview
            </label>
            <select
              value={form.appearance.defaultPreviewDevice}
              onChange={(e) =>
                setForm({
                  ...form,
                  appearance: {
                    ...form.appearance,
                    defaultPreviewDevice: e.target.value as
                      | 'mobile'
                      | 'tablet'
                      | 'desktop',
                  },
                })
              }
              className="w-full h-10 px-3 text-sm border border-[#E7E5E4] bg-[#FFFFFF]"
            >
              <option value="mobile">Mobile</option>
              <option value="tablet">Tablet</option>
              <option value="desktop">Desktop</option>
            </select>
          </div>

          <div className="flex items-end">
            <label className="flex items-center gap-2.5 h-10 text-sm text-[#1C1917] cursor-pointer">
              <input
                type="checkbox"
                checked={form.account.removeBranding}
                onChange={(e) =>
                  setForm({
                    ...form,
                    account: {
                      ...form.account,
                      removeBranding: e.target.checked,
                    },
                  })
                }
                className="w-4 h-4 accent-[#1C1917]"
              />
              <span>Remove Diginvi Branding</span>
            </label>
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section className="border border-[#E7E5E4] bg-[#FFFFFF] p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#1C1917]">Notifications</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {(
            [
              { key: 'rsvpUpdates', label: 'RSVP Confirmations' },
              { key: 'guestbookEntries', label: 'Guestbook Wishes' },
              { key: 'guestPhotoUploads', label: 'Guest Photo Uploads' },
            ] as const
          ).map((item) => (
            <label
              key={item.key}
              className="flex items-center gap-2.5 text-sm text-[#1C1917] cursor-pointer"
            >
              <input
                type="checkbox"
                checked={form.notifications[item.key]}
                onChange={(e) =>
                  setForm({
                    ...form,
                    notifications: {
                      ...form.notifications,
                      [item.key]: e.target.checked,
                    },
                  })
                }
                className="w-4 h-4 accent-[#1C1917]"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </section>

      {/* WhatsApp Configuration */}
      <section className="border border-[#E7E5E4] bg-[#FFFFFF] p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#1C1917]">
          WhatsApp Configuration
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#5C4B3E] mb-1.5">
              Default WhatsApp Number
            </label>
            <input
              type="tel"
              value={form.whatsapp.defaultNumber}
              onChange={(e) =>
                setForm({
                  ...form,
                  whatsapp: { ...form.whatsapp, defaultNumber: e.target.value },
                })
              }
              placeholder="6281234567890"
              className="w-full h-10 px-3 text-sm tabular-nums border border-[#E7E5E4] bg-[#FFFFFF]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C4B3E] mb-1.5">
              Share Message Prefix
            </label>
            <input
              type="text"
              value={form.whatsapp.defaultSharePrefix}
              onChange={(e) =>
                setForm({
                  ...form,
                  whatsapp: {
                    ...form.whatsapp,
                    defaultSharePrefix: e.target.value,
                  },
                })
              }
              className="w-full h-10 px-3 text-sm border border-[#E7E5E4] bg-[#FFFFFF]"
            />
          </div>
        </div>
      </section>

      {/* Storage Information & Reset Demo Data */}
      <section className="border border-[#E7E5E4] bg-[#F5F5F4] p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-[#8B6D52]" />
            <h2 className="text-base font-semibold text-[#1C1917]">
              Storage Information
            </h2>
          </div>
          <span className="text-xs font-medium text-[#8B6D52]">
            {stats?.mode || 'Local Demo Mode'}
          </span>
        </div>

        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: 'Invitations', value: stats.invitationsCount },
              { label: 'RSVPs', value: stats.rsvpCount },
              { label: 'Wishes', value: stats.wishesCount },
              { label: 'Guest Photos', value: stats.guestPhotosCount },
              {
                label: 'Local Usage',
                value: `${(stats.estimatedBytes / 1024).toFixed(1)} KB`,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-[#FFFFFF] border border-[#E7E5E4] p-3.5"
              >
                <div className="text-lg font-bold tabular-nums text-[#1C1917]">
                  {item.value}
                </div>
                <div className="text-[11px] text-[#7A7067] mt-0.5">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="pt-2 flex items-center justify-between gap-4">
          <span className="text-xs text-[#7A7067]">
            Local browser storage only · Cloud adapter ready
          </span>
          <button
            type="button"
            disabled={resetting}
            onClick={handleReset}
            className="h-10 px-4 inline-flex items-center gap-2 text-xs font-medium border border-[#B45F46] bg-[#FFFFFF] text-[#B45F46] hover:bg-[#B45F46] hover:text-[#FFFFFF] transition-colors disabled:opacity-60"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {resetting ? 'Resetting...' : 'Reset Demo Data'}
          </button>
        </div>
      </section>
    </form>
  );
}
