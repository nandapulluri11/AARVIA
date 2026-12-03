import React, { useState } from 'react';
import { aarviaApi } from '../../services/aarviaApi';
import type { NavRoute } from '../../types/aarvia';
import { AarviaLogo } from '../../components/ai/AarviaLogo';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';

export const AuthOnboardingPage: React.FC<{ onNavigate: (route: NavRoute) => void }> = ({
  onNavigate,
}) => {
  const [step, setStep] = useState<'welcome' | 'login' | 'register' | 'forgot' | 'onboarding'>('welcome');
  const [email, setEmail] = useState('nanda.kishore@university.edu');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('Nanda Kishore');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [onbStep, setOnbStep] = useState(1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {(['welcome', 'login', 'register', 'forgot', 'onboarding'] as const).map((s) => (
            <Button
              key={s}
              size="sm"
              variant={step === s ? 'primary' : 'secondary'}
              onClick={() => {
                setError(null);
                setStep(s);
              }}
            >
              {s.toUpperCase()}
            </Button>
          ))}
        </div>
        <Badge tone="neutral">Simulated Auth UI (No Backend)</Badge>
      </div>

      {step === 'welcome' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7 space-y-4">
            <AarviaLogo showTagline size={42} />
            <h2 className="font-heading text-3xl font-extrabold text-white">
              Your Intelligent <span className="text-[var(--color-cyan)]">Student Companion.</span>
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              One connected platform for Study Hub, AI Tutor, Career Hub, Projects, and Personal Life.
            </p>
          </Card>
          <Card className="lg:col-span-5 flex flex-col justify-center space-y-3">
            <h3 className="font-heading text-xl font-bold text-white">Welcome to AARVIA</h3>
            <Button fullWidth onClick={() => setStep('register')}>
              Get Started — Create Account
            </Button>
            <Button fullWidth variant="secondary" onClick={() => setStep('login')}>
              I already have an account — Log In
            </Button>
          </Card>
        </div>
      )}

      {step === 'login' && (
        <Card className="mx-auto max-w-md space-y-4">
          <h2 className="font-heading text-xl font-bold text-white">Welcome back</h2>
          <Input label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={error ?? undefined}
          />
          <Button
            fullWidth
            loading={submitting}
            onClick={async () => {
              if (!password.trim()) {
                setError('Please enter your password.');
                return;
              }
              setError(null);
              setSubmitting(true);
              try {
                await aarviaApi.login(email, password);
                onNavigate('dashboard');
              } catch (err) {
                setError(
                  err instanceof Error
                    ? `${err.message} (Ensure FastAPI backend is running on port 8000)`
                    : 'Unable to sign in.'
                );
              } finally {
                setSubmitting(false);
              }
            }}
          >
            Log In
          </Button>
        </Card>
      )}

      {step === 'register' && (
        <Card className="mx-auto max-w-md space-y-4">
          <h2 className="font-heading text-xl font-bold text-white">Create your account</h2>
          <Input label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <Input label="University email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input
            label="Password"
            type="password"
            placeholder="Minimum 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={error ?? undefined}
          />
          <Button
            fullWidth
            loading={submitting}
            onClick={async () => {
              setError(null);
              setSubmitting(true);
              try {
                await aarviaApi.register({ email, password: password || 'Password123!', full_name: fullName });
                setStep('onboarding');
              } catch (err) {
                setError(
                  err instanceof Error
                    ? `${err.message} (Backend offline? You can still preview Onboarding below.)`
                    : 'Registration failed.'
                );
              } finally {
                setSubmitting(false);
              }
            }}
          >
            Continue to Onboarding →
          </Button>
          <Button fullWidth variant="ghost" onClick={() => setStep('onboarding')}>
            Preview Onboarding (Demo Mode)
          </Button>
        </Card>
      )}

      {step === 'forgot' && (
        <Card className="mx-auto max-w-md space-y-4">
          <h2 className="font-heading text-xl font-bold text-white">Reset password</h2>
          <Input label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button fullWidth onClick={() => setStep('login')}>
            Send Reset Link (Simulated)
          </Button>
        </Card>
      )}

      {step === 'onboarding' && (
        <Card className="mx-auto max-w-xl space-y-4">
          <div className="flex items-center justify-between">
            <Badge tone="cyan">Step {onbStep} of 4</Badge>
            <span className="text-xs text-[var(--text-secondary)]">Student Onboarding</span>
          </div>
          {onbStep === 1 && <Input label="Preferred Name" defaultValue="Nanda" />}
          {onbStep === 2 && <Input label="Degree & Branch" defaultValue="B.Tech · Computer Science (Sem 5)" />}
          {onbStep === 3 && <Input label="Career Interest (Optional)" defaultValue="Full Stack Developer" />}
          {onbStep === 4 && (
            <p className="text-sm text-[var(--text-secondary)]">
              Preferred Language: <strong className="text-white">English</strong> (Telugu &amp; Hindi supported)
            </p>
          )}
          <div className="flex justify-between pt-2">
            <Button
              variant="secondary"
              disabled={onbStep === 1}
              onClick={() => setOnbStep((s) => Math.max(1, s - 1))}
            >
              ← Back
            </Button>
            {onbStep < 4 ? (
              <Button onClick={() => setOnbStep((s) => s + 1)}>Continue →</Button>
            ) : (
              <Button onClick={() => onNavigate('dashboard')}>Finish &amp; Open Dashboard</Button>
            )}
          </div>
        </Card>
      )}
    </div>
  );
};
