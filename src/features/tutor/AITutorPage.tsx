import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, Upload } from 'lucide-react';
import { aiService } from '../../services/aiService';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

export const AITutorPage: React.FC = () => {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);

  const askTutor = async (q: string) => {
    const query = q.trim();
    if (!query) return;
    setLoading(true);
    const res = await aiService.sendMessage(query);
    setLoading(false);
    setAnswer(res.text);
  };

  return (
    <div className="space-y-6">
      <Card className="border-[rgba(37,99,255,0.45)] text-center py-8">
        <h2 className="font-heading text-2xl font-bold text-white">What would you like to learn today?</h2>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Ask a concept doubt, upload lecture notes (PDF/DOCX), or practice with quizzes and flashcards.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            askTutor(question);
          }}
          className="mx-auto mt-5 flex max-w-2xl flex-col gap-2 sm:flex-row"
        >
          <input
            type="text"
            aria-label="Ask AI Tutor a question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder='Ask a question… e.g. "Explain BCNF vs 3NF with an example"'
            className="h-11 flex-1 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-4 text-sm text-white placeholder:text-[var(--text-placeholder)] focus:border-[var(--border-focus)] focus:outline-none"
          />
          <Button type="submit" loading={loading}>
            Ask Tutor →
          </Button>
        </form>
        {answer && (
          <div className="mx-auto mt-4 max-w-2xl rounded-[var(--radius-md)] border border-[rgba(6,214,255,0.35)] bg-[var(--surface-elevated)] p-4 text-left">
            <Badge tone="info">Simulated AI Tutor Explanation</Badge>
            <p className="mt-2 text-sm text-white">{answer}</p>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[rgba(6,214,255,0.45)] bg-[var(--surface-elevated)] text-[var(--color-cyan)]">
            <HelpCircle className="h-6 w-6" />
          </div>
          <h3 className="mt-3 font-heading text-base font-semibold text-white">Ask a Doubt</h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Step-by-step explanations tailored to your CSE syllabus.
          </p>
          <Button
            size="sm"
            fullWidth
            className="mt-4"
            onClick={() => {
              setQuestion('Explain BCNF vs 3NF with an example');
              askTutor('Explain BCNF vs 3NF with an example');
            }}
          >
            Start Doubt Session
          </Button>
        </Card>

        <Card className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[rgba(37,99,255,0.55)] bg-[var(--surface-elevated)] text-[#60A5FA]">
            <Upload className="h-6 w-6" />
          </div>
          <h3 className="mt-3 font-heading text-base font-semibold text-white">Upload Document</h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Upload PDFs or lecture notes for instant summaries &amp; Q&amp;A.
          </p>
          <label className="mt-4 inline-flex h-8 w-full cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-xs font-semibold text-white hover:border-[var(--border-active)]">
            <span>{uploadedFile ? `Selected: ${uploadedFile}` : 'Upload PDF / Notes'}</span>
            <input
              type="file"
              accept=".pdf,.docx,.txt"
              className="sr-only"
              onChange={(e) => setUploadedFile(e.target.files?.[0]?.name ?? null)}
            />
          </label>
        </Card>

        <Card className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[rgba(74,222,128,0.45)] bg-[var(--surface-elevated)] text-[#4ADE80]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h3 className="mt-3 font-heading text-base font-semibold text-white">Practice &amp; Flashcards</h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Quick sample MCQ check below (interactive UI foundation).
          </p>
          <Badge tone="success" className="mt-4">
            Interactive Sample Ready
          </Badge>
        </Card>
      </div>

      {/* Sample Practice Question */}
      <Card>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-heading text-base font-semibold text-white">Quick Practice: DBMS Normalization</h3>
          <Badge tone="neutral">Sample Quiz</Badge>
        </div>
        <p className="mt-2 text-sm text-white">
          Which normal form removes transitive dependencies between non-prime attributes?
        </p>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {['1NF', '2NF', '3NF'].map((opt, idx) => (
            <button
              key={opt}
              type="button"
              onClick={() => setQuizAnswer(idx)}
              className={[
                'rounded-[var(--radius-md)] border px-4 py-2.5 text-left text-sm font-medium cursor-pointer',
                quizAnswer === idx
                  ? idx === 2
                    ? 'border-[var(--status-success-fg)] bg-[var(--status-success-bg)] text-white'
                    : 'border-[var(--status-error-fg)] bg-[var(--status-error-bg)] text-white'
                  : 'border-[var(--border-default)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-white',
              ].join(' ')}
            >
              {opt}
            </button>
          ))}
        </div>
        {quizAnswer !== null && (
          <p className="mt-3 text-xs font-medium text-[var(--color-cyan)]">
            {quizAnswer === 2
              ? '✓ Correct! 3NF eliminates transitive dependencies on candidate keys.'
              : '✕ Not quite — 3NF is the normal form that removes transitive dependencies.'}
          </p>
        )}
      </Card>
    </div>
  );
};
