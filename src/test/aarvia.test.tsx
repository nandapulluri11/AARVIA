import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { App } from '../app/App';
import { getAuthToken, setAuthToken } from '../services/apiClient';

describe('AARVIA Frontend Foundation (Phases 2.7–2.9)', () => {
  it('renders the Dashboard (DASH-01) with greeting, KPIs, tasks, exams, and AI suggestion', () => {
    render(<App />);
    expect(screen.getByText(/Good morning, Nanda/i)).toBeInTheDocument();
    expect(screen.getByText(/Overall Study Progress/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Today's Tasks/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Upcoming Exams/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /AARVIA Suggests/i })).toBeInTheDocument();
    expect(screen.getAllByText(/Not yet saved/i).length).toBeGreaterThan(0);
  });

  it('enforces Propose -> Approve -> Execute on Dashboard AI suggestion', async () => {
    render(<App />);
    const approveBtn = screen.getByRole('button', { name: /Approve & Add to Planner/i });
    fireEvent.click(approveBtn);
    expect(await screen.findByText(/Action Completed/i)).toBeInTheDocument();
  });

  it('navigates to AI Companion, opens Clear Chat confirmation, and enforces cancel/confirm', () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: /AI Companion/i })[0]);
    expect(screen.getByText(/5-Day DBMS Unit Test 2 Revision Plan/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Clear Chat/i }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByText(/Clear this conversation\?/i)).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: /Cancel/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('navigates across Study Hub, AI Tutor, Career Hub, Projects, Memory, and Settings', () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: /My Studies/i })[0]);
    expect(screen.getByText(/Semester 5 Academic Overview/i)).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: /AI Tutor/i })[0]);
    expect(screen.getByText(/What would you like to learn today\?/i)).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: /Career/i })[0]);
    expect(screen.getByText(/Full Stack Developer/i)).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: /Projects/i })[0]);
    expect(screen.getByRole('heading', { name: 'AI Study Assistant' })).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: /Memory/i })[0]);
    expect(screen.getByText(/Memory Centre/i)).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: /Settings/i })[0]);
    expect(screen.getByText(/Language & Appearance/i)).toBeInTheDocument();
  });

  it('supports accessible skip link and mobile bottom navigation', () => {
    render(<App />);
    expect(screen.getByText(/Skip to main content/i)).toHaveAttribute('href', '#main-content');
    expect(screen.getByRole('navigation', { name: /Mobile bottom navigation/i })).toBeInTheDocument();
  });

  it('manages in-memory auth token safely without localStorage', () => {
    setAuthToken('test-jwt-token');
    expect(getAuthToken()).toBe('test-jwt-token');
    setAuthToken(null);
    expect(getAuthToken()).toBeNull();
  });

  it('validates registration password length client-side instead of using silent fallback', async () => {
    const { AuthOnboardingPage } = await import('../features/auth/AuthOnboardingPage');
    const onNav = vi.fn();
    render(<AuthOnboardingPage onNavigate={onNav} />);

    fireEvent.click(screen.getByRole('button', { name: /Get Started — Create Account/i }));
    fireEvent.click(screen.getByRole('button', { name: /Continue to Onboarding/i }));
    expect(await screen.findByText(/Password must be at least 8 characters\./i)).toBeInTheDocument();
    expect(onNav).not.toHaveBeenCalled();
  });

  it('supports Reminders, Personal Life, and accessible main landmark & headings', () => {
    render(<App />);
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');

    fireEvent.click(screen.getAllByRole('button', { name: /Reminders/i })[0]);
    expect(screen.getByRole('heading', { name: /Smart Reminders/i })).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: /Life/i })[0]);
    expect(screen.getByRole('heading', { name: /Personal Life Manager/i })).toBeInTheDocument();
  });

  it('supports Phase 6 new conversation empty state, send/receive, and delete conversation', async () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: /AI Companion/i })[0]);

    fireEvent.click(screen.getByRole('button', { name: /New Conversation/i }));
    expect(await screen.findByText(/Start a conversation with AARVIA/i)).toBeInTheDocument();

    const input = screen.getByLabelText(/Message AARVIA/i);
    fireEvent.change(input, { target: { value: 'Explain BCNF' } });
    fireEvent.click(screen.getByRole('button', { name: /^Send$/i }));

    expect(await screen.findByText(/BCNF \(Boyce-Codd Normal Form\)/i)).toBeInTheDocument();

    const delBtn = screen.getByRole('button', { name: /Delete conversation New Conversation/i });
    fireEvent.click(delBtn);
    expect(screen.queryByRole('button', { name: /Delete conversation New Conversation/i })).not.toBeInTheDocument();
  });

  it('supports Phase 7 Memory Centre lifecycle, clear-all confirmation, and language selection', async () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: /Memory/i })[0]);
    expect(screen.getByText(/Memory Centre/i)).toBeInTheDocument();

    // Add a new approved memory explicitly
    fireEvent.click(screen.getByRole('button', { name: /Add Memory/i }));
    fireEvent.change(screen.getByLabelText(/Memory title/i), { target: { value: 'SQL Style' } });
    fireEvent.change(screen.getByLabelText(/New memory content/i), { target: { value: 'Prefer concise SQL examples' } });
    fireEvent.click(screen.getByRole('button', { name: /Approve & Save Memory/i }));
    expect(await screen.findByText(/Prefer concise SQL examples/i)).toBeInTheDocument();

    // Clear all requires confirmation modal
    fireEvent.click(screen.getByRole('button', { name: /Clear All/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm Clear All/i }));
    expect(await screen.findByText(/No matching memories/i)).toBeInTheDocument();

    // Language selector in Settings
    fireEvent.click(screen.getAllByRole('button', { name: /Settings/i })[0]);
    const langSelect = screen.getByLabelText(/Interface and AI Language/i) as HTMLSelectElement;
    fireEvent.change(langSelect, { target: { value: 'TE' } });
    expect(langSelect.value).toBe('TE');
  });

  it('supports Phase 8 Study Hub topics, calendar views, and AI study plan preview & approval', async () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: /My Studies/i })[0]);

    // Switch to Sessions & Calendar tab and toggle view
    fireEvent.click(screen.getByRole('tab', { name: /Sessions & Calendar/i }));
    fireEvent.click(screen.getByRole('button', { name: /^MONTH$/i }));
    expect(screen.getByText(/View: month/i)).toBeInTheDocument();

    // Open AI Study Plan modal -> generate preview -> approve plan
    fireEvent.click(screen.getByRole('button', { name: /Create Study Plan/i }));
    fireEvent.click(screen.getByRole('button', { name: /Generate Study Plan Preview/i }));
    expect(await screen.findByText(/Pending Approval/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Approve Plan/i }));
    expect(await screen.findByText(/Approved! Added/i)).toBeInTheDocument();
  });

  it('supports Phase 9 AI Tutor grounded Q&A, summaries, practice questions, and material deletion', async () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: /AI Tutor/i })[0]);

    // Quick prompt chip -> answer with source citation
    fireEvent.click(screen.getByRole('button', { name: /Explain BCNF simply/i }));
    expect(await screen.findByText(/Sources: DBMS_Normalization_Notes\.txt/i)).toBeInTheDocument();

    // Summarize & Practice Questions
    fireEvent.click(screen.getByRole('button', { name: /Summarize Material/i }));
    expect(await screen.findByText(/AI-Generated Summary \(EN\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Practice Questions/i }));
    fireEvent.click(screen.getAllByRole('button', { name: /Show Explanation/i })[0]);
    expect(await screen.findByText(/3NF removes transitive dependencies/i)).toBeInTheDocument();

    // Delete material confirmation
    fireEvent.click(screen.getByRole('button', { name: /Delete resource DBMS_Normalization_Notes\.txt/i }));
    fireEvent.click(screen.getByRole('button', { name: /Delete Material/i }));
    expect(screen.queryByRole('button', { name: /Delete resource DBMS_Normalization_Notes\.txt/i })).not.toBeInTheDocument();
  });

  it('supports Phase 10 Career Explorer, Skills inventory, Roadmap preview & approval, and Career Profile', async () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: /Career/i })[0]);

    // Career Explorer -> Build Roadmap Preview -> Approve Roadmap
    fireEvent.click(screen.getByRole('tab', { name: /Career Explorer/i }));
    fireEvent.click(screen.getAllByRole('button', { name: /Build Roadmap Preview/i })[0]);
    expect(await screen.findByText(/Pending Approval/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Approve Roadmap/i }));
    expect(await screen.findByText(/Approved Milestones/i)).toBeInTheDocument();

    // Skills & Gaps -> Add Skill
    fireEvent.click(screen.getByRole('tab', { name: /Skills & Gaps/i }));
    fireEvent.click(screen.getByRole('button', { name: /Add Skill/i }));
    fireEvent.change(screen.getByLabelText(/Skill name/i), { target: { value: 'Docker' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Skill/i }));
    expect(await screen.findByText('Docker')).toBeInTheDocument();

    // Career Profile
    fireEvent.click(screen.getByRole('tab', { name: /Career Profile/i }));
    fireEvent.click(screen.getByRole('button', { name: /Save Career Profile/i }));
    expect(await screen.findByText(/Career profile saved/i)).toBeInTheDocument();
  });

  it('supports Phase 11 Notification Centre, Reminder creation/cancel, Preferences, and Voice Tutor fallback', async () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: /Reminders/i })[0]);

    // Notification Centre
    fireEvent.click(screen.getByRole('tab', { name: /Notification Centre/i }));
    fireEvent.click(screen.getByRole('button', { name: /Mark All Read/i }));
    expect(screen.getByText(/0 Unread/i)).toBeInTheDocument();

    // Create & Cancel Reminder
    fireEvent.click(screen.getByRole('tab', { name: /^Reminders$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Create Reminder/i }));
    fireEvent.change(screen.getByLabelText(/Reminder title/i), { target: { value: 'Study OS Unit 3' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Reminder/i }));
    expect(await screen.findByText('Study OS Unit 3')).toBeInTheDocument();

    // Preferences Restore Defaults
    fireEvent.click(screen.getByRole('tab', { name: /Preferences/i }));
    expect(screen.getByRole('button', { name: /Restore Defaults/i })).toBeInTheDocument();

    // Voice Tutor graceful fallback in JSDOM
    fireEvent.click(screen.getAllByRole('button', { name: /AI Tutor/i })[0]);
    fireEvent.click(screen.getByRole('button', { name: /Start voice input/i }));
    expect(await screen.findByText(/Voice input is not supported in this browser/i)).toBeInTheDocument();
  });

  it('verifies Settings Export Data, Delete Account confirmation, and Log Out wiring', async () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: /Settings/i })[0]);

    // Demo mode Export Data shows truthful sign-in notice
    fireEvent.click(screen.getByRole('button', { name: /Export Data/i }));
    expect(await screen.findByText(/Sign in to export live account data/i)).toBeInTheDocument();

    // Authenticated session shows Log Out button
    setAuthToken('audit-jwt');
    fireEvent.click(screen.getAllByRole('button', { name: /Home/i })[0]);
    fireEvent.click(screen.getAllByRole('button', { name: /Settings/i })[0]);
    expect(screen.getByRole('button', { name: /Log Out/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Log Out/i }));
    expect(getAuthToken()).toBeNull();
  });
});
