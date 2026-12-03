import React, { useState } from 'react';
import { Search } from 'lucide-react';
import type { MemoryItem } from '../../types/aarvia';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Toggle } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';

export interface MemoryPageProps {
  memories: MemoryItem[];
  memoryEnabled: boolean;
  onToggleGlobalMemory: (enabled: boolean) => void;
  onToggleItem: (id: string) => void;
  onEditItem: (id: string, nextContent: string) => void;
  onDeleteItem: (id: string) => void;
}

export const MemoryPage: React.FC<MemoryPageProps> = ({
  memories,
  memoryEnabled,
  onToggleGlobalMemory,
  onToggleItem,
  onEditItem,
  onDeleteItem,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | MemoryItem['category']>('All');
  const [editing, setEditing] = useState<MemoryItem | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [deleting, setDeleting] = useState<MemoryItem | null>(null);

  const filtered = memories.filter((m) => {
    const matchCat = category === 'All' || m.category === category;
    const matchText = m.content.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchText;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold text-white">Memory Centre</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            AARVIA remembers what you approve. Edit, disable, or delete any memory anytime.
          </p>
        </div>
        <Card className="py-2 px-4">
          <Toggle
            label={memoryEnabled ? 'Memory Active' : 'Memory Turned Off'}
            checked={memoryEnabled}
            onChange={onToggleGlobalMemory}
          />
        </Card>
      </div>

      {!memoryEnabled && (
        <Card accentColor="warning">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[var(--status-warning-fg)]">
                ⚠ Personal Memory is Turned Off
              </h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                AARVIA will not save new details or personalize responses until you turn Memory back on.
              </p>
            </div>
            <Button size="sm" onClick={() => onToggleGlobalMemory(true)}>
              Turn Memory On
            </Button>
          </div>
        </Card>
      )}

      <Card accentColor="blue" className="py-3">
        <p className="text-xs text-white">
          ℹ Your memories are private to your account. Disabling or deleting a memory stops AARVIA from using it immediately.
        </p>
      </Card>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[var(--text-secondary)]" />
          <input
            type="search"
            aria-label="Search saved memories"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search saved memories…"
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-card)] pl-9 pr-3 text-sm text-white placeholder:text-[var(--text-placeholder)] focus:border-[var(--border-focus)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(['All', 'Academic', 'Career', 'Profile', 'Preferences'] as const).map((cat) => (
            <Button
              key={cat}
              size="sm"
              variant={category === cat ? 'primary' : 'secondary'}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching memories"
          description="Nothing saved here yet, or your filter returned no results."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((mem) => (
            <Card
              key={mem.id}
              className={!mem.enabled ? 'border-dashed opacity-80 bg-[#0E2040]' : ''}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={mem.enabled ? 'cyan' : 'neutral'}>{mem.category}</Badge>
                    {!mem.enabled && <Badge tone="warning">Memory Disabled</Badge>}
                  </div>
                  <p className="text-sm font-semibold text-white">{mem.content}</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Saved {mem.savedDate} · Used by {mem.usedBy}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant={mem.enabled ? 'secondary' : 'primary'}
                    onClick={() => onToggleItem(mem.id)}
                  >
                    {mem.enabled ? 'Disable' : 'Enable'}
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setEditing(mem);
                      setEditDraft(mem.content);
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => setDeleting(mem)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Memory Modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit Memory"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (editing && editDraft.trim()) {
                  onEditItem(editing.id, editDraft.trim());
                  setEditing(null);
                }
              }}
            >
              Save Changes
            </Button>
          </>
        }
      >
        <textarea
          aria-label="Memory content"
          rows={3}
          value={editDraft}
          onChange={(e) => setEditDraft(e.target.value)}
          className="w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] p-3 text-sm text-white"
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete this memory?"
        description="AARVIA will immediately stop referencing this item. This cannot be undone."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deleting) {
                  onDeleteItem(deleting.id);
                  setDeleting(null);
                }
              }}
            >
              Delete Memory
            </Button>
          </>
        }
      >
        <p className="rounded-[var(--radius-md)] bg-[var(--surface-card)] p-3 text-sm text-white">
          &ldquo;{deleting?.content}&rdquo;
        </p>
      </Modal>
    </div>
  );
};
