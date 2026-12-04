import React, { useRef, useState } from 'react';
import { BookOpen, CheckCircle2, FileText, HelpCircle, Mic, MicOff, RotateCcw, Sparkles, Square, Trash2, Upload, Volume2 } from 'lucide-react';
import { SAMPLE_SUBJECTS } from '../../data/sampleData';
import { aarviaApi } from '../../services/aarviaApi';
import { aiService } from '../../services/aiService';
import { getAuthToken } from '../../services/apiClient';
import type { LanguageCode } from '../../types/aarvia';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';

interface ResourceItem {
  id: string;
  filename: string;
  subjectId: string;
  status: 'uploading' | 'ready' | 'failed';
  sizeLabel: string;
}

interface TutorTurn {
  id: string;
  question: string;
  answer: string;
  isMock: boolean;
  sources: Array<{ filename: string; excerpt: string }>;
}

interface PracticeItem {
  id: string;
  question_type: 'mcq' | 'short_answer' | 'conceptual';
  prompt: string;
  options: string[];
  explanation_on_request: string;
}

export const AITutorPage: React.FC = () => {
  const [subjectId, setSubjectId] = useState(SAMPLE_SUBJECTS[0].id);
  const [language, setLanguage] = useState<LanguageCode>('EN');
  const [style, setStyle] = useState<'simple' | 'detailed' | 'step_by_step'>('step_by_step');
  const [question, setQuestion] = useState('');
  const [turns, setTurns] = useState<TutorTurn[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedQuestion, setLastFailedQuestion] = useState<string | null>(null);

  const [resources, setResources] = useState<ResourceItem[]>([
    { id: 'demo-res-1', filename: 'DBMS_Normalization_Notes.txt', subjectId: SAMPLE_SUBJECTS[0].id, status: 'ready', sizeLabel: '4 KB (Sample)' },
  ]);
  const [selectedResourceIds, setSelectedResourceIds] = useState<string[]>(['demo-res-1']);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deletingResource, setDeletingResource] = useState<ResourceItem | null>(null);

  const [summaryData, setSummaryData] = useState<{
    summary: string;
    concepts: string[];
    revision: string[];
  } | null>(null);

  const [practiceList, setPracticeList] = useState<PracticeItem[]>([]);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [voiceListening, setVoiceListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [speakingTurnId, setSpeakingTurnId] = useState<string | null>(null);
  const recognitionRef = useRef<{ stop: () => void; abort?: () => void } | null>(null);

  const startVoiceInput = () => {
    setVoiceNotice(null);
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNotice('Voice input is not supported in this browser. Please type your question below.');
      return;
    }

    try {
      const rec = new SpeechRec() as {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
        abort: () => void;
      };
      rec.lang = language === 'TE' ? 'te-IN' : language === 'HI' ? 'hi-IN' : 'en-IN';
      rec.interimResults = false;
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript ?? '';
        if (transcript) setQuestion((prev) => (prev ? `${prev} ${transcript}` : transcript));
      };
      rec.onerror = () => {
        setVoiceNotice('Microphone permission denied or speech recognition error. You can type instead.');
        setVoiceListening(false);
      };
      rec.onend = () => setVoiceListening(false);
      recognitionRef.current = rec;
      setVoiceListening(true);
      rec.start();
    } catch {
      setVoiceNotice('Unable to start voice recognition in this browser.');
      setVoiceListening(false);
    }
  };

  const stopVoiceInput = (cancel = false) => {
    if (cancel) {
      recognitionRef.current?.abort?.();
    } else {
      recognitionRef.current?.stop();
    }
    setVoiceListening(false);
  };

  const speakText = (turnId: string, text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setVoiceNotice('Text-to-speech is not supported in this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = language === 'TE' ? 'te-IN' : language === 'HI' ? 'hi-IN' : 'en-US';
    utter.onend = () => setSpeakingTurnId(null);
    setSpeakingTurnId(turnId);
    window.speechSynthesis.speak(utter);
  };

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingTurnId(null);
  };

  const askTutor = async (q: string, isRetry = false) => {
    const query = q.trim();
    if (!query || loading) return;
    setError(null);
    setLastFailedQuestion(null);
    if (!isRetry) setQuestion('');
    setLoading(true);

    try {
      if (getAuthToken()) {
        const res = await aarviaApi.tutorChat({
          question: query,
          subject_id: subjectId,
          resource_ids: selectedResourceIds.filter((id) => !id.startsWith('demo-')),
          style,
          language,
        });
        setTurns((prev) => [
          ...prev,
          {
            id: `tt-${Date.now()}`,
            question: query,
            answer: res.answer,
            isMock: res.is_mock,
            sources: res.source_references.map((s) => ({ filename: s.filename, excerpt: s.excerpt })),
          },
        ]);
      } else {
        const res = await aiService.sendMessage(query);
        const activeDocs = resources.filter((r) => selectedResourceIds.includes(r.id));
        setTurns((prev) => [
          ...prev,
          {
            id: `tt-${Date.now()}`,
            question: query,
            answer: `[${language} · ${style.replace('_', ' ')}] ${res.text}`,
            isMock: true,
            sources: activeDocs.map((d) => ({
              filename: d.filename,
              excerpt: 'Demo mode reference: upload and authenticate to run full server-side document grounding.',
            })),
          },
        ]);
      }
    } catch (err) {
      setLastFailedQuestion(query);
      setError(err instanceof Error ? err.message : 'Unable to reach AI Tutor. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (file: File | undefined) => {
    if (!file || uploading) return;
    setUploadError(null);
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (!['pdf', 'txt', 'docx'].includes(ext)) {
      setUploadError('Unsupported file type. Only PDF, TXT, and DOCX are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File exceeds 5 MB maximum upload limit.');
      return;
    }

    setUploading(true);
    let id = `res-${Date.now()}`;
    if (getAuthToken()) {
      try {
        const uploaded = await aarviaApi.uploadStudyResource(file, subjectId);
        id = uploaded.id;
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : 'Upload failed.');
        setUploading(false);
        return;
      }
    }
    setResources((prev) => [
      { id, filename: file.name, subjectId, status: 'ready', sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB` },
      ...prev,
    ]);
    setSelectedResourceIds((prev) => [id, ...prev]);
    setUploading(false);
  };

  const handleSummarize = async () => {
    const activeDocs = resources.filter((r) => selectedResourceIds.includes(r.id));
    if (activeDocs.length === 0) return;
    if (getAuthToken() && activeDocs.some((d) => !d.id.startsWith('demo-'))) {
      try {
        const res = await aarviaApi.tutorSummarize({
          resource_ids: activeDocs.filter((d) => !d.id.startsWith('demo-')).map((d) => d.id),
          language,
        });
        setSummaryData({
          summary: res.summary,
          concepts: res.important_concepts,
          revision: res.revision_points,
        });
        return;
      } catch {
        // Fall through to demo summary
      }
    }
    setSummaryData({
      summary: `AI-Generated Summary (${language}) for ${activeDocs.map((d) => d.filename).join(', ')}: Focuses on core definitions, key properties, and exam-ready examples.`,
      concepts: ['Core normalization rules & candidate keys', 'Step-by-step decomposition without lossless-join violations'],
      revision: ['Review highlighted definitions and practice 2 worked examples.'],
    });
  };

  const handleGeneratePractice = async () => {
    const activeDocs = resources.filter((r) => selectedResourceIds.includes(r.id));
    if (getAuthToken() && activeDocs.some((d) => !d.id.startsWith('demo-'))) {
      try {
        const res = await aarviaApi.tutorPracticeQuestions({
          topic: question.trim() || activeDocs[0]?.filename || 'DBMS',
          resource_ids: activeDocs.filter((d) => !d.id.startsWith('demo-')).map((d) => d.id),
          count: 3,
          language,
        });
        setPracticeList(res.questions);
        setRevealedIds({});
        return;
      } catch {
        // Fall through to demo questions
      }
    }
    setPracticeList([
      {
        id: 'pq-demo-1',
        question_type: 'mcq',
        prompt: 'Which normal form removes transitive dependencies between non-prime attributes?',
        options: ['1NF', '2NF', '3NF'],
        explanation_on_request: '3NF removes transitive dependencies on candidate keys.',
      },
      {
        id: 'pq-demo-2',
        question_type: 'short_answer',
        prompt: 'Explain the difference between 3NF and BCNF in your own words.',
        options: [],
        explanation_on_request: 'BCNF requires every determinant of a non-trivial FD to be a superkey.',
      },
    ]);
    setRevealedIds({});
  };

  return (
    <div className="space-y-6">
      <Card className="border-[rgba(37,99,255,0.45)] py-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-heading text-2xl font-bold text-white">What would you like to learn today?</h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Ask doubts, upload PDF/TXT/DOCX notes, generate summaries, and test yourself with grounded practice questions.
            </p>
          </div>
          {turns.length > 0 && (
            <Button size="sm" variant="secondary" onClick={() => setTurns([])}>
              Clear Conversation
            </Button>
          )}
        </div>

        {/* Selectors */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select
            aria-label="Tutor subject"
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            className="h-10 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
          >
            {SAMPLE_SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>{s.code} · {s.name}</option>
            ))}
          </select>
          <select
            aria-label="Explanation style"
            value={style}
            onChange={(e) => setStyle(e.target.value as 'simple' | 'detailed' | 'step_by_step')}
            className="h-10 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
          >
            <option value="step_by_step">Step-by-step explanation</option>
            <option value="simple">Explain simply</option>
            <option value="detailed">Detailed explanation</option>
          </select>
          <select
            aria-label="Tutor language"
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguageCode)}
            className="h-10 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
          >
            <option value="EN">English (EN)</option>
            <option value="TE">తెలుగు (TE)</option>
            <option value="HI">हिन्दी (HI)</option>
          </select>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            askTutor(question);
          }}
          className="flex flex-col gap-2 sm:flex-row"
        >
          <input
            type="text"
            aria-label="Ask AI Tutor a question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder='Ask a question… e.g. "Explain BCNF vs 3NF with an example"'
            className="h-11 flex-1 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-4 text-sm text-white placeholder:text-[var(--text-placeholder)] focus:border-[var(--border-focus)] focus:outline-none"
          />
          {!voiceListening ? (
            <Button
              type="button"
              variant="secondary"
              leftIcon={<Mic className="h-4 w-4" />}
              onClick={startVoiceInput}
              aria-label="Start voice input"
            >
              Voice
            </Button>
          ) : (
            <div className="flex gap-1.5">
              <Button type="button" variant="secondary" leftIcon={<Square className="h-3.5 w-3.5" />} onClick={() => stopVoiceInput(false)}>
                Stop
              </Button>
              <Button type="button" variant="ghost" leftIcon={<MicOff className="h-3.5 w-3.5" />} onClick={() => stopVoiceInput(true)}>
                Cancel
              </Button>
            </div>
          )}
          <Button type="submit" loading={loading} disabled={loading || !question.trim()}>
            Ask Tutor →
          </Button>
        </form>

        {voiceListening && (
          <div role="status" className="text-xs font-semibold text-[var(--color-cyan)]">
            ● Listening… Speak now, then click Stop to edit or send.
          </div>
        )}
        {voiceNotice && (
          <div role="status" className="text-xs text-[var(--status-warning-fg)]">
            {voiceNotice}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {['Explain BCNF simply', 'Step-by-step SQL Joins', 'Key revision points'].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => askTutor(p)}
              className="rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 py-1 text-xs text-[var(--text-secondary)] hover:text-white cursor-pointer"
            >
              {p}
            </button>
          ))}
        </div>

        {error && (
          <div role="alert" className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--status-danger-fg)]/40 bg-[var(--surface-elevated)] p-3 text-xs text-white">
            <span>{error}</span>
            {lastFailedQuestion && (
              <Button size="sm" variant="secondary" leftIcon={<RotateCcw className="h-3.5 w-3.5" />} onClick={() => askTutor(lastFailedQuestion, true)}>
                Retry
              </Button>
            )}
          </div>
        )}

        {turns.map((t) => (
          <div key={t.id} className="space-y-2 rounded-[var(--radius-md)] border border-[rgba(6,214,255,0.35)] bg-[var(--surface-elevated)] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--color-cyan)]">Q: {t.question}</span>
              <div className="flex items-center gap-2">
                {speakingTurnId === t.id ? (
                  <Button size="sm" variant="ghost" leftIcon={<Square className="h-3 w-3" />} onClick={stopSpeech}>
                    Stop Audio
                  </Button>
                ) : (
                  <Button size="sm" variant="ghost" leftIcon={<Volume2 className="h-3.5 w-3.5" />} onClick={() => speakText(t.id, t.answer)}>
                    Listen
                  </Button>
                )}
                <Badge tone="info">{t.isMock ? 'Simulated AI Tutor' : 'Grounded AI Tutor'}</Badge>
              </div>
            </div>
            <p className="text-sm text-white whitespace-pre-line">{t.answer}</p>
            {t.sources.length > 0 && (
              <div className="border-t border-[var(--border-default)] pt-2 text-xs text-[var(--text-secondary)]">
                Sources: {t.sources.map((s) => s.filename).join(', ')}
              </div>
            )}
          </div>
        ))}
      </Card>

      {/* Study Materials Upload + Learning Actions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Upload className="h-4 w-4 text-[var(--color-cyan)]" />
              <h3 className="font-heading text-base font-semibold text-white">Study Materials (PDF, TXT, DOCX)</h3>
            </div>
            <label className="inline-flex h-8 cursor-pointer items-center rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 text-xs font-semibold text-white hover:border-[var(--border-active)]">
              <span>{uploading ? 'Processing…' : 'Upload File'}</span>
              <input
                type="file"
                aria-label="Upload study material"
                accept=".pdf,.docx,.txt"
                className="sr-only"
                onChange={(e) => handleFileUpload(e.target.files?.[0])}
              />
            </label>
          </div>
          {uploadError && <p role="alert" className="text-xs text-[var(--status-danger-fg)]">{uploadError}</p>}
          <div className="space-y-2">
            {resources.map((r) => {
              const checked = selectedResourceIds.includes(r.id);
              return (
                <div key={r.id} className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] bg-[var(--surface-elevated)] p-2.5 text-xs">
                  <label className="flex items-center gap-2 text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedResourceIds((prev) =>
                          checked ? prev.filter((x) => x !== r.id) : [...prev, r.id]
                        )
                      }
                      className="h-4 w-4 accent-[var(--color-cyan)]"
                    />
                    <FileText className="h-4 w-4 text-[var(--color-cyan)]" />
                    <span className="font-semibold">{r.filename}</span>
                    <span className="text-[var(--text-secondary)]">({r.sizeLabel})</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <Badge tone="success">{r.status}</Badge>
                    <button
                      type="button"
                      aria-label={`Delete resource ${r.filename}`}
                      onClick={() => setDeletingResource(r)}
                      className="rounded p-1 text-[var(--text-secondary)] hover:bg-white/10 hover:text-white cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="lg:col-span-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[var(--color-cyan)]" />
              <h3 className="font-heading text-base font-semibold text-white">Summaries &amp; Practice</h3>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" leftIcon={<Sparkles className="h-3.5 w-3.5" />} onClick={handleSummarize}>
                Summarize Material
              </Button>
              <Button size="sm" leftIcon={<HelpCircle className="h-3.5 w-3.5" />} onClick={handleGeneratePractice}>
                Practice Questions
              </Button>
            </div>
          </div>

          {summaryData && (
            <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-elevated)] p-3 text-xs space-y-1.5">
              <Badge tone="cyan">AI-Generated Summary</Badge>
              <p className="text-white">{summaryData.summary}</p>
              <ul className="list-disc pl-4 text-[var(--text-secondary)]">
                {summaryData.concepts.map((c, i) => <li key={i}>{c}</li>)}
              </ul>
            </div>
          )}

          {practiceList.map((pq) => (
            <div key={pq.id} className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-elevated)] p-3 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <Badge tone="neutral">{pq.question_type.toUpperCase()}</Badge>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setRevealedIds((prev) => ({ ...prev, [pq.id]: !prev[pq.id] }))}
                >
                  {revealedIds[pq.id] ? 'Hide Explanation' : 'Show Explanation'}
                </Button>
              </div>
              <p className="text-sm font-medium text-white">{pq.prompt}</p>
              {revealedIds[pq.id] && (
                <p className="flex items-center gap-1.5 text-[var(--color-cyan)]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{pq.explanation_on_request}</span>
                </p>
              )}
            </div>
          ))}
        </Card>
      </div>

      {/* Delete Resource Confirmation Modal */}
      <Modal
        open={Boolean(deletingResource)}
        onClose={() => setDeletingResource(null)}
        title="Delete study material?"
        description="This removes the uploaded file and extracted text from your account."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeletingResource(null)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deletingResource) {
                  if (getAuthToken() && !deletingResource.id.startsWith('demo-')) {
                    void aarviaApi.deleteStudyResource(deletingResource.id).catch(() => {});
                  }
                  setResources((prev) => prev.filter((x) => x.id !== deletingResource.id));
                  setSelectedResourceIds((prev) => prev.filter((x) => x !== deletingResource.id));
                  setDeletingResource(null);
                }
              }}
            >
              Delete Material
            </Button>
          </>
        }
      >
        <p className="text-sm text-white">{deletingResource?.filename}</p>
      </Modal>
    </div>
  );
};
