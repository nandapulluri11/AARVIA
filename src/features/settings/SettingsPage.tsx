import React, { useState } from 'react';
import { SAMPLE_STUDENT } from '../../data/sampleData';
import { aarviaApi } from '../../services/aarviaApi';
import { getAuthToken, setAuthToken } from '../../services/apiClient';
import type { LanguageCode, NavRoute } from '../../types/aarvia';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Toggle } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';

export const SettingsPage: React.FC<{
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  memoryEnabled: boolean;
  onToggleMemory: (next: boolean) => void;
  onNavigate: (route: NavRoute) => void;
  onNotify: (msg: string) => void;
  onLogout?: () => void;
}> = ({
  language,
  onLanguageChange,
  memoryEnabled,
  onToggleMemory,
  onNavigate,
  onNotify,
  onLogout,
}) => {
  const [notifEnabled, setNotifEnabled] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--action-primary)] font-heading text-lg font-bold text-white">
              {SAMPLE_STUDENT.initials}
            </div>
            <div>
              <h2 className="font-heading text-lg font-bold text-white">{SAMPLE_STUDENT.name}</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {SAMPLE_STUDENT.yearBranch} · {SAMPLE_STUDENT.email}
              </p>
            </div>
          </div>
          <Badge tone={getAuthToken() ? 'success' : 'neutral'}>
            {getAuthToken() ? 'Authenticated Session' : 'Demo Profile'}
          </Badge>
          {getAuthToken() && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                aarviaApi.logout();
                onLogout?.();
                onNotify('Logged out');
                onNavigate('auth');
              }}
            >
              Log Out
            </Button>
          )}
        </div>
      </Card>

      <Card>
        <h3 className="font-heading text-base font-semibold text-white">Language &amp; Appearance</h3>
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-white">Interface &amp; AI Language</div>
              <div className="text-xs text-[var(--text-secondary)]">
                Supports English, Telugu (తెలుగు), and Hindi (हिन्दी)
              </div>
            </div>
            <select
              aria-label="Interface and AI Language"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
              className="h-10 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 text-sm text-white"
            >
              <option value="EN">English (EN)</option>
              <option value="TE">తెలుగు (TE)</option>
              <option value="HI">हिन्दी (HI)</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-default)] pt-4">
            <div>
              <div className="text-sm font-semibold text-white">Theme</div>
              <div className="text-xs text-[var(--text-secondary)]">
                Navy Dashboard (Dark) is primary V1 theme
              </div>
            </div>
            <Badge tone="cyan">Navy Dashboard (Dark)</Badge>
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="font-heading text-base font-semibold text-white">Notifications &amp; Memory</h3>
        <div className="mt-3 divide-y divide-[var(--border-default)]">
          <Toggle
            label="Smart Assignment & Exam Notifications"
            description="Push and email reminders for upcoming deadlines"
            checked={notifEnabled}
            onChange={setNotifEnabled}
          />
          <Toggle
            label="Personal Memory"
            description="Allow AARVIA to personalize responses from approved memories"
            checked={memoryEnabled}
            onChange={onToggleMemory}
          />
        </div>
        <div className="mt-3">
          <Button size="sm" variant="secondary" onClick={() => onNavigate('memory')}>
            Manage Memory Centre →
          </Button>
        </div>
      </Card>

      <Card>
        <h3 className="font-heading text-base font-semibold text-white">Privacy, Data Export &amp; Account</h3>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold text-white">Export Your Data</div>
            <div className="text-xs text-[var(--text-secondary)]">
              Download your profile, study records, tasks, and memories (simulated JSON export)
            </div>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={async () => {
              if (!getAuthToken()) {
                onNotify('Sign in to export live account data (Demo mode active)');
                return;
              }
              try {
                const data = await aarviaApi.exportMyData();
                const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'aarvia-account-export.json';
                a.click();
                URL.revokeObjectURL(url);
                onNotify('Account data exported');
              } catch {
                onNotify('Unable to export data right now');
              }
            }}
          >
            Export Data
          </Button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-default)] pt-4">
          <div>
            <div className="text-sm font-semibold text-[var(--status-error-fg)]">Delete Account</div>
            <div className="text-xs text-[var(--text-secondary)]">
              Permanently deletes your account and all data (requires confirmation)
            </div>
          </div>
          <Button size="sm" variant="destructive" onClick={() => setDeleteModalOpen(true)}>
            Delete Account
          </Button>
        </div>
      </Card>

      <Modal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Confirm Account Deletion"
        description="This action is permanent and cannot be undone once backend auth is connected."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                setDeleteModalOpen(false);
                if (!getAuthToken()) {
                  onNotify('Sign in with an account to delete it (Demo mode)');
                  return;
                }
                try {
                  await aarviaApi.deleteMyAccount();
                  setAuthToken(null);
                  onLogout?.();
                  onNotify('Account permanently deleted');
                  onNavigate('auth');
                } catch {
                  onNotify('Failed to delete account');
                }
              }}
            >
              Confirm Delete
            </Button>
          </>
        }
      >
        <p className="text-xs text-[var(--text-secondary)]">
          All study subjects, tasks, projects, and saved memories would be permanently erased.
        </p>
      </Modal>
    </div>
  );
};
