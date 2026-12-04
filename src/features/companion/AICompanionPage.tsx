import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Mic, Plus, RotateCcw, Send, Sparkles, Trash2 } from 'lucide-react';
import { aiService } from '../../services/aiService';
import type { ConversationThread, NavRoute } from '../../types/aarvia';
import { AIActionApprovalCard } from '../../components/ai/AIActionApprovalCard';
import { AarviaLogo } from '../../components/ai/AarviaLogo';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';

export interface AICompanionPageProps {
  conversations: ConversationThread[];
  activeThreadId: string;
  onSelectThread: (id: string) => void;
  onNewConversation: () => void;
  onAppendMessage: (threadId: string, msg: ConversationThread['messages'][number]) => void;
  onClearThread: (threadId: string) => void;
  onApproveAction: (threadId: string, msgId: string, actionId: string) => void;
  onCancelAction: (threadId: string, msgId: string, actionId: string) => void;
  onDeleteThread?: (threadId: string) => void;
  memoryEnabled: boolean;
  onNavigate: (route: NavRoute) => void;
}

export const AICompanionPage: React.FC<AICompanionPageProps> = ({
  conversations,
  activeThreadId,
  onSelectThread,
  onNewConversation,
  onAppendMessage,
  onClearThread,
  onApproveAction,
  onCancelAction,
  onDeleteThread,
  memoryEnabled,
  onNavigate,
}) => {
  const [composer, setComposer] = useState('');
  const [searchHistory, setSearchHistory] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [voiceState, setVoiceState] = useState<'idle' | 'recording' | 'processing' | 'unavailable'>('idle');
  const [clearModalOpen, setClearModalOpen] = useState(false);
  const [editTimesOpen, setEditTimesOpen] = useState(false);
  const [mobileShowHistory, setMobileShowHistory] = useState(false);
  const [editedTime, setEditedTime] = useState('8:00 PM');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeThread = conversations.find((c) => c.id === activeThreadId) ?? conversations[0];
  const filteredThreads = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchHistory.toLowerCase())
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView?.({ behavior: 'smooth' });
  }, [activeThread?.messages.length, isThinking]);

  const sendPrompt = async (text: string, isRetry = false) => {
    const trimmed = text.trim();
    if (!trimmed || !activeThread || isThinking) return;
    setChatError(null);
    setLastFailedPrompt(null);
    if (!isRetry) {
      setComposer('');
      onAppendMessage(activeThread.id, {
        id: `usr-${Date.now()}`,
        sender: 'user',
        text: trimmed,
        timestamp: 'Just now',
      });
    }
    setIsThinking(true);
    try {
      const reply = await aiService.sendMessage(trimmed, activeThread.id);
      onAppendMessage(activeThread.id, reply);
    } catch (err) {
      setLastFailedPrompt(trimmed);
      setChatError(
        err instanceof Error ? err.message : 'Unable to reach AI Companion. Please retry.'
      );
    } finally {
      setIsThinking(false);
    }
  };

  const handleVoiceToggle = () => {
    if (voiceState === 'idle') {
      setVoiceState('recording');
    } else if (voiceState === 'recording') {
      setVoiceState('processing');
      setTimeout(() => {
        setVoiceState('idle');
        setComposer('Remind me to revise DBMS normalization tonight at 8 PM');
      }, 450);
    } else {
      setVoiceState('idle');
    }
  };

  return (
    <div className="flex h-[calc(100vh-11rem)] md:h-[calc(100vh-8rem)] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-card)]">
      {/* Conversation History Panel (Desktop/Tablet always visible; Mobile toggleable) */}
      <aside
        aria-label="Conversation history"
        className={[
          'w-full md:w-64 lg:w-72 shrink-0 flex-col border-r border-[var(--border-default)] bg-[#091834] p-4',
          mobileShowHistory ? 'flex' : 'hidden md:flex',
        ].join(' ')}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-heading text-sm font-bold text-white">Conversations</h2>
          <Badge tone="neutral">Mock AI</Badge>
        </div>

        <Button
          size="sm"
          fullWidth
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => {
            onNewConversation();
            setMobileShowHistory(false);
          }}
          className="mt-3"
        >
          New Conversation
        </Button>

        <input
          type="search"
          aria-label="Search past chats"
          value={searchHistory}
          onChange={(e) => setSearchHistory(e.target.value)}
          placeholder="Search past chats…"
          className="mt-3 h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-card)] px-3 text-xs text-white placeholder:text-[var(--text-placeholder)] focus:border-[var(--border-focus)] focus:outline-none"
        />

        <div className="mt-4 flex-1 space-y-2 overflow-y-auto">
          {filteredThreads.map((thread) => {
            const selected = thread.id === activeThread?.id;
            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => {
                  onSelectThread(thread.id);
                  setMobileShowHistory(false);
                }}
                className={[
                  'relative w-full rounded-[var(--radius-md)] p-3 text-left transition-colors cursor-pointer',
                  selected
                    ? 'border border-[var(--border-default)] bg-[var(--surface-card)]'
                    : 'hover:bg-white/5',
                ].join(' ')}
              >
                {selected && (
                  <span
                    aria-hidden="true"
                    className="absolute top-2 bottom-2 left-0 w-[3px] rounded-full bg-[var(--color-cyan)]"
                  />
                )}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-white">{thread.title}</div>
                    <div className="mt-0.5 truncate text-xs text-[var(--color-cyan)]">{thread.subtitle}</div>
                  </div>
                  {onDeleteThread && conversations.length > 1 && (
                    <span
                      role="button"
                      tabIndex={0}
                      aria-label={`Delete conversation ${thread.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteThread(thread.id);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          e.stopPropagation();
                          onDeleteThread(thread.id);
                        }
                      }}
                      className="rounded p-1 text-[var(--text-secondary)] hover:bg-white/10 hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Chat Workspace */}
      <section
        aria-label="AI Companion Chat"
        className={[
          'flex-1 flex-col min-w-0 bg-[var(--surface-base)]',
          mobileShowHistory ? 'hidden md:flex' : 'flex',
        ].join(' ')}
      >
        {/* Chat Sub-Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-default)] px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileShowHistory(true)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-cyan)] md:hidden cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" /> Chats
            </button>
            <button
              type="button"
              onClick={() => onNavigate('memory')}
              className="inline-flex items-center gap-2 rounded-full border border-[rgba(6,214,255,0.45)] bg-[var(--surface-elevated)] px-3 py-1 text-xs font-semibold text-white hover:border-[var(--border-active)] cursor-pointer"
            >
              <span
                className={`h-2 w-2 rounded-full ${memoryEnabled ? 'bg-[#4ADE80]' : 'bg-[#FCD34D]'}`}
                aria-hidden="true"
              />
              <span>{memoryEnabled ? 'Memory On' : 'Memory Off'}</span>
              <span className="text-[var(--color-cyan)]">· Settings →</span>
            </button>
          </div>

          <Button
            size="sm"
            variant="secondary"
            leftIcon={<Trash2 className="h-3.5 w-3.5" />}
            onClick={() => setClearModalOpen(true)}
          >
            Clear Chat
          </Button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
          {activeThread && activeThread.messages.length === 0 && !isThinking && (
            <div className="mx-auto my-8 max-w-md rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-card)] p-6 text-center space-y-3">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(6,214,255,0.45)] bg-[var(--surface-elevated)]">
                <Sparkles className="h-5 w-5 text-[var(--color-cyan)]" />
              </div>
              <h3 className="font-heading text-base font-bold text-white">Start a conversation with AARVIA</h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Ask for study plans, concept explanations, or schedule reminders. Any planner changes always ask for your approval first.
              </p>
            </div>
          )}

          {activeThread?.messages.map((msg) =>
            msg.sender === 'user' ? (
              <div key={msg.id} className="flex flex-col items-end">
                <div className="max-w-xl rounded-[var(--radius-lg)] bg-[var(--action-primary)] px-4 py-3 text-sm font-medium text-white shadow-[var(--shadow-sm)]">
                  {msg.text}
                </div>
                <span className="mt-1 text-xs text-[var(--text-secondary)]">You · {msg.timestamp}</span>
              </div>
            ) : (
              <div key={msg.id} className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[rgba(6,214,255,0.45)] bg-[var(--surface-card)]">
                  <AarviaLogo compact size={20} />
                </div>
                <div className="max-w-2xl flex-1 space-y-2">
                  {msg.contextNote && (
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] px-3 py-1 text-xs text-[var(--text-secondary)]">
                      <span className="text-[var(--status-success-fg)]">✓</span>
                      <span>{msg.contextNote}</span>
                    </div>
                  )}
                  <div className="rounded-[var(--radius-lg)] border border-[var(--border-default)] border-l-4 border-l-[var(--color-cyan)] bg-[var(--surface-card)] p-4 shadow-[var(--shadow-sm)]">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-white">{msg.text}</p>
                      <span className="text-xs text-[var(--text-secondary)]">{msg.timestamp}</span>
                    </div>

                    {msg.scheduleItems && (
                      <div className="mt-3 space-y-1.5">
                        {msg.scheduleItems.map((row, idx) => (
                          <div
                            key={row.day}
                            className={[
                              'flex flex-wrap items-center justify-between gap-2 rounded-md px-3 py-1.5 text-xs sm:text-sm',
                              idx % 2 === 0 ? 'bg-[var(--surface-elevated)]' : '',
                            ].join(' ')}
                          >
                            <div>
                              <span className="font-semibold text-[var(--color-cyan)]">{row.day}: </span>
                              <span className="text-white">{row.topic}</span>
                            </div>
                            <span className="text-xs text-[var(--text-secondary)]">{row.time}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {msg.actionProposal && (
                      <AIActionApprovalCard
                        proposal={msg.actionProposal}
                        onApprove={(actionId) => onApproveAction(activeThread.id, msg.id, actionId)}
                        onEdit={() => setEditTimesOpen(true)}
                        onCancel={(actionId) => onCancelAction(activeThread.id, msg.id, actionId)}
                      />
                    )}
                  </div>
                </div>
              </div>
            )
          )}

          {isThinking && (
            <div className="flex items-center gap-3" role="status" aria-live="polite">
              <AarviaLogo compact size={24} />
              <span className="rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-2 text-xs text-[var(--color-cyan)]">
                AARVIA is thinking…
              </span>
            </div>
          )}

          {chatError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--status-danger-fg)]/40 bg-[var(--surface-card)] px-4 py-3 text-xs text-white"
            >
              <span>{chatError}</span>
              {lastFailedPrompt && (
                <Button
                  size="sm"
                  variant="secondary"
                  leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                  onClick={() => sendPrompt(lastFailedPrompt, true)}
                >
                  Retry
                </Button>
              )}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Prompts + Composer */}
        <div className="border-t border-[var(--border-default)] p-3 sm:p-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {['Explain BCNF with example', 'Quiz me on SQL Joins', 'Check my OS readiness'].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendPrompt(chip)}
                className="rounded-full border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-active)] hover:text-white cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          {voiceState === 'recording' && (
            <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--color-cyan)] bg-[var(--surface-card)] px-4 py-2 text-xs">
              <span className="font-semibold text-white">● Listening… (Simulated Voice Input)</span>
              <Button size="sm" onClick={handleVoiceToggle}>
                Stop &amp; Transcribe
              </Button>
            </div>
          )}

          {voiceState === 'processing' && (
            <div className="rounded-[var(--radius-md)] border border-[var(--action-primary)] bg-[var(--surface-card)] px-4 py-2 text-xs text-[var(--color-cyan)]">
              Transcribing voice message…
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPrompt(composer);
            }}
            className="flex items-center gap-2 rounded-[var(--radius-lg)] border border-[rgba(37,99,255,0.55)] bg-[var(--surface-card)] p-2"
          >
            <input
              type="text"
              aria-label="Message AARVIA"
              value={composer}
              onChange={(e) => setComposer(e.target.value)}
              placeholder="Ask AARVIA a follow-up or request a change…"
              className="h-10 flex-1 bg-transparent px-2 text-sm text-white placeholder:text-[var(--text-placeholder)] focus:outline-none"
            />
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="border-[rgba(6,214,255,0.45)] text-[var(--color-cyan)]"
              leftIcon={<Mic className="h-4 w-4" />}
              onClick={handleVoiceToggle}
              aria-label="Voice input"
            >
              Voice
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isThinking || !composer.trim()}
              leftIcon={<Send className="h-3.5 w-3.5" />}
            >
              Send
            </Button>
          </form>
        </div>
      </section>

      {/* Clear Chat Confirmation Modal */}
      <Modal
        open={clearModalOpen}
        onClose={() => setClearModalOpen(false)}
        title="Clear this conversation?"
        description={`This removes all messages in "${activeThread?.title ?? 'current chat'}".`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setClearModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (activeThread) onClearThread(activeThread.id);
                setClearModalOpen(false);
              }}
            >
              Clear Chat
            </Button>
          </>
        }
      >
        <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-card)] p-3 text-xs text-[var(--text-secondary)]">
          ℹ Your saved Personal Memory and approved Planner tasks will not be deleted.
        </div>
      </Modal>

      {/* Edit Times Modal */}
      <Modal
        open={editTimesOpen}
        onClose={() => setEditTimesOpen(false)}
        title="Edit Study Session Times"
        description="Adjust your preferred daily study slot before approving."
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditTimesOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setEditTimesOpen(false);
              }}
            >
              Save &amp; Keep Pending
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <label className="block text-xs font-semibold text-white">
            Daily Revision Time Slot
            <input
              type="text"
              value={editedTime}
              onChange={(e) => setEditedTime(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
            />
          </label>
        </div>
      </Modal>
    </div>
  );
};
