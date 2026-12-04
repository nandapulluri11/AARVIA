import React, { useState } from 'react';
import { Plus, Search } from 'lucide-react';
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
  onAddMemory?: (payload: { title: string; category: MemoryItem['category']; content: string }) => void;
  onApproveMemory?: (id: string) => void;
  onRejectMemory?: (id: string) => void;
  onClearAllMemories?: () => void;
}

export const MemoryPage: React.FC<MemoryPageProps> = ({
  memories,
  memoryEnabled,
  onToggleGlobalMemory,
  onToggleItem,
  onEditItem,
  onDeleteItem,
  onAddMemory,
  onApproveMemory,
  onRejectMemory,
  onClearAllMemories,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | MemoryItem['category']>('All');
  const [editing, setEditing] = useState<MemoryItem | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [deleting, setDeleting] = useState<MemoryItem | null>(null);
  const [viewing, setViewing] = useState<MemoryItem | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [clearAllOpen, setClearAllOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<MemoryItem['category']>('Academic');
  const [newContent, setNewContent] = useState('');

  const pendingMemories = memories.filter((m) => m.status === 'pending_approval');
  const approvedCount = memories.filter((m) => (m.status ?? 'approved') === 'approved' && m.enabled).length;

  const filtered = memories.filter((m) => {
    if (m.status === 'pending_approval' || m.status === 'rejected') return false;
    const matchCat = category === 'All' || m.category === category;
    const matchText =
      m.content.toLowerCase().includes(search.toLowerCase()) ||
      (m.title ?? '').toLowerCase().includes(search.toLowerCase());
    return matchCat && matchText;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-heading text-2xl font-bold text-white">Memory Centre</h2>
            <Badge tone="cyan">{approvedCount} Approved</Badge>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            AARVIA remembers only what you approve. Inspect, edit, disable, or delete any memory anytime.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onAddMemory && (
            <Button size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setAddModalOpen(true)}>
              Add Memory
            </Button>
          )}
          {onClearAllMemories && memories.length > 0 && (
            <Button size="sm" variant="destructive" onClick={() => setClearAllOpen(true)}>
              Clear All
            </Button>
          )}
          <Card className="py-2 px-4">
            <Toggle
              label={memoryEnabled ? 'Memory Active' : 'Memory Turned Off'}
              checked={memoryEnabled}
              onChange={onToggleGlobalMemory}
            />
          </Card>
        </div>
      </div>

      {pendingMemories.length > 0 && (
        <Card accentColor="cyan" className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-sm font-bold text-white">
              Pending Memory Approvals ({pendingMemories.length})
            </h3>
            <Badge tone="warning">Requires Your Approval</Badge>
          </div>
          <div className="space-y-2">
            {pendingMemories.map((pm) => (
              <div
                key={pm.id}
                className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-base)] p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Badge tone="cyan">{pm.category}</Badge>
                    <span className="text-xs font-semibold text-white">{pm.title ?? 'Proposed Memory'}</span>
                  </div>
                  <p className="mt-1 text-sm text-white">{pm.content}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {onApproveMemory && (
                    <Button size="sm" onClick={() => onApproveMemory(pm.id)}>
                      Approve
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setEditing(pm);
                      setEditDraft(pm.content);
                    }}
                  >
                    Edit
                  </Button>
                  {onRejectMemory && (
                    <Button size="sm" variant="destructive" onClick={() => onRejectMemory(pm.id)}>
                      Reject
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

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
          {(['All', 'Academic', 'Learning', 'Career', 'Communication', 'Profile', 'Preferences'] as const).map((cat) => (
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
                    <Badge tone={mem.enabled ? 'success' : 'warning'}>
                      {mem.enabled ? 'Approved' : 'Memory Disabled'}
                    </Badge>
                    {mem.title && <span className="text-xs font-semibold text-white">{mem.title}</span>}
                  </div>
                  <p className="text-sm font-semibold text-white">{mem.content}</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Saved {mem.savedDate}{mem.updatedAt ? ` · Updated ${mem.updatedAt}` : ''} · Used by {mem.usedBy}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="ghost" onClick={() => setViewing(mem)}>
                    View
                  </Button>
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

      {/* View Memory Details Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing?.title ?? 'Memory Details'}
        description={`Category: ${viewing?.category ?? ''} · Status: ${viewing?.enabled ? 'Approved & Active' : 'Disabled'}`}
        footer={<Button onClick={() => setViewing(null)}>Close</Button>}
      >
        <div className="space-y-2 text-sm text-white">
          <p className="rounded-[var(--radius-md)] bg-[var(--surface-card)] p-3">{viewing?.content}</p>
          <p className="text-xs text-[var(--text-secondary)]">
            Saved: {viewing?.savedDate} · Used by: {viewing?.usedBy}
          </p>
        </div>
      </Modal>

      {/* Add Memory Modal (Explicit User Approval) */}
      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add Approved Memory"
        description="Save a preference or study goal that AARVIA can use to personalize your experience."
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (onAddMemory && newContent.trim()) {
                  onAddMemory({
                    title: newTitle.trim() || `${newCategory} Preference`,
                    category: newCategory,
                    content: newContent.trim(),
                  });
                  setNewTitle('');
                  setNewContent('');
                  setAddModalOpen(false);
                }
              }}
            >
              Approve &amp; Save Memory
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <input
            type="text"
            aria-label="Memory title"
            placeholder="Short title (e.g., Preferred Revision Style)"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
          />
          <select
            aria-label="Memory category"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as MemoryItem['category'])}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
          >
            <option value="Academic">Academic</option>
            <option value="Learning">Learning</option>
            <option value="Career">Career</option>
            <option value="Communication">Communication</option>
            <option value="Preferences">Preferences</option>
          </select>
          <textarea
            aria-label="New memory content"
            rows={3}
            placeholder="What should AARVIA remember?"
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            className="w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] p-3 text-sm text-white"
          />
        </div>
      </Modal>

      {/* Clear All Confirmation Modal */}
      <Modal
        open={clearAllOpen}
        onClose={() => setClearAllOpen(false)}
        title="Clear all saved memories?"
        description="This permanently removes all saved memories from your account. Disabling memory keeps them without using them."
        footer={
          <>
            <Button variant="secondary" onClick={() => setClearAllOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                onClearAllMemories?.();
                setClearAllOpen(false);
              }}
            >
              Confirm Clear All
            </Button>
          </>
        }
      >
        <p className="text-xs text-[var(--text-secondary)]">
          Deleted memories cannot be automatically restored if you turn Memory back on later.
        </p>
      </Modal>
    </div>
  );
};
