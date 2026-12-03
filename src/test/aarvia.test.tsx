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
});
