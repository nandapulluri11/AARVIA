import React, { useState } from 'react';
import {
  Bell,
  BookOpen,
  Briefcase,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  Globe,
  GraduationCap,
  Home,
  MessageSquare,
  Search,
  Settings,
  User,
} from 'lucide-react';
import { SAMPLE_STUDENT } from '../../data/sampleData';
import type { LanguageCode, NavRoute } from '../../types/aarvia';
import { AarviaLogo } from '../ai/AarviaLogo';

export interface AppShellProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  pageTitle: string;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  reminderCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavRoute; label: string; icon: React.ReactNode; badge?: string }[] = [
  { id: 'dashboard', label: 'Home', icon: <Home className="h-5 w-5" /> },
  { id: 'companion', label: 'AI Companion', icon: <MessageSquare className="h-5 w-5" />, badge: 'AI' },
  { id: 'studies', label: 'My Studies', icon: <BookOpen className="h-5 w-5" /> },
  { id: 'tutor', label: 'AI Tutor', icon: <GraduationCap className="h-5 w-5" /> },
  { id: 'career', label: 'Career', icon: <Briefcase className="h-5 w-5" /> },
  { id: 'projects', label: 'Projects', icon: <Code2 className="h-5 w-5" /> },
  { id: 'personal-life', label: 'My Life', icon: <Calendar className="h-5 w-5" /> },
  { id: 'reminders', label: 'Reminders', icon: <Bell className="h-5 w-5" /> },
  { id: 'memory', label: 'Memory', icon: <Clock className="h-5 w-5" /> },
];

/**
 * Shared responsive AARVIA application shell:
 * - Desktop (>=1024px): 260px persistent sidebar (collapsible on tablet/laptop)
 * - Tablet (768-1023px): 64px icon-only rail with expand button
 * - Mobile (<768px): 5-item bottom navigation (Home, Chat, Planner, Growth, Profile)
 */
export const AppShell: React.FC<AppShellProps> = ({
  activeRoute,
  onNavigate,
  pageTitle,
  language,
  onLanguageChange,
  reminderCount,
  searchQuery,
  onSearchChange,
  children,
}) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const cycleLanguage = () => {
    const order: LanguageCode[] = ['EN', 'TE', 'HI'];
    const next = order[(order.indexOf(language) + 1) % order.length];
    onLanguageChange(next);
  };

  const isMobileTabActive = (tab: 'home' | 'chat' | 'planner' | 'growth' | 'profile') => {
    if (tab === 'home') return activeRoute === 'dashboard';
    if (tab === 'chat') return activeRoute === 'companion';
    if (tab === 'planner')
      return activeRoute === 'studies' || activeRoute === 'tutor' || activeRoute === 'personal-life' || activeRoute === 'reminders';
    if (tab === 'growth') return activeRoute === 'career' || activeRoute === 'projects';
    return activeRoute === 'memory' || activeRoute === 'settings';
  };

  return (
    <div className="min-h-screen bg-[var(--surface-base)] text-white flex flex-col md:flex-row">
      <a href="#main-content" className="sr-skip-link">
        Skip to main content
      </a>

      {/* Desktop / Tablet Sidebar */}
      <aside
        aria-label="Primary navigation"
        className={[
          'hidden md:flex flex-col shrink-0 border-r border-[var(--border-default)] bg-[var(--surface-sidebar)] transition-all duration-200',
          sidebarCollapsed ? 'w-16' : 'md:w-16 lg:w-[260px]',
        ].join(' ')}
      >
        <div className="flex h-16 items-center justify-between px-4 border-b border-[var(--border-default)]">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="cursor-pointer text-left"
            aria-label="Go to AARVIA Dashboard"
          >
            <span className="lg:hidden">
              <AarviaLogo compact size={30} />
            </span>
            <span className="hidden lg:inline-flex">
              <AarviaLogo compact={sidebarCollapsed} size={32} />
            </span>
          </button>
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!sidebarCollapsed}
            className="hidden lg:inline-flex rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-white/5 hover:text-white cursor-pointer"
          >
            {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3 overflow-y-auto" aria-label="Main modules">
          {NAV_ITEMS.map((item) => {
            const active = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                title={item.label}
                className={[
                  'relative flex w-full items-center gap-3 rounded-[var(--radius-md)] px-3 py-2.5 text-sm transition-colors cursor-pointer',
                  active
                    ? 'bg-[var(--surface-card)] font-semibold text-white'
                    : 'font-medium text-[var(--text-secondary)] hover:bg-white/5 hover:text-white',
                ].join(' ')}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-[var(--color-cyan)]"
                  />
                )}
                <span className={active ? 'text-[var(--color-cyan)]' : ''}>{item.icon}</span>
                {!sidebarCollapsed && (
                  <span className="hidden lg:inline truncate">{item.label}</span>
                )}
                {!sidebarCollapsed && item.id === 'companion' && (
                  <span className="hidden lg:inline-flex ml-auto rounded-md bg-[rgba(37,99,255,0.24)] px-2 py-0.5 text-xs font-semibold text-[var(--color-cyan)]">
                    AI
                  </span>
                )}
                {!sidebarCollapsed && item.id === 'reminders' && reminderCount > 0 && (
                  <span className="hidden lg:inline-flex ml-auto rounded-full bg-[var(--surface-elevated)] px-2 py-0.5 text-xs font-semibold text-white">
                    {reminderCount}
                  </span>
                )}
              </button>
            );
          })}

          <div className="my-3 border-t border-[var(--border-default)]" />

          <button
            type="button"
            onClick={() => onNavigate('settings')}
            aria-current={activeRoute === 'settings' ? 'page' : undefined}
            className={[
              'relative flex w-full items-center gap-3 rounded-[var(--radius-md)] px-3 py-2.5 text-sm transition-colors cursor-pointer',
              activeRoute === 'settings'
                ? 'bg-[var(--surface-card)] font-semibold text-white'
                : 'font-medium text-[var(--text-secondary)] hover:bg-white/5 hover:text-white',
            ].join(' ')}
          >
            {activeRoute === 'settings' && (
              <span
                aria-hidden="true"
                className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-[var(--color-cyan)]"
              />
            )}
            <Settings className={`h-5 w-5 ${activeRoute === 'settings' ? 'text-[var(--color-cyan)]' : ''}`} />
            {!sidebarCollapsed && <span className="hidden lg:inline">Settings</span>}
          </button>

          {!sidebarCollapsed && (
            <div className="hidden lg:flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('showcase')}
                className="flex-1 rounded-lg border border-[var(--border-default)] px-2 py-1.5 text-xs text-[var(--text-secondary)] hover:text-white cursor-pointer"
              >
                UI Showcase
              </button>
              <button
                type="button"
                onClick={() => onNavigate('auth')}
                className="flex-1 rounded-lg border border-[var(--border-default)] px-2 py-1.5 text-xs text-[var(--text-secondary)] hover:text-white cursor-pointer"
              >
                Auth Preview
              </button>
            </div>
          )}
        </nav>

        {/* User Profile Footer */}
        <div className="p-3 border-t border-[var(--border-default)]">
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="flex w-full items-center gap-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-card)] p-2.5 text-left hover:border-[var(--border-strong)] cursor-pointer"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--action-primary)] text-xs font-bold text-white">
              {SAMPLE_STUDENT.initials}
            </div>
            {!sidebarCollapsed && (
              <div className="hidden lg:block min-w-0">
                <div className="truncate text-sm font-semibold text-white">{SAMPLE_STUDENT.name}</div>
                <div className="truncate text-xs text-[var(--text-secondary)]">{SAMPLE_STUDENT.yearBranch}</div>
              </div>
            )}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col pb-20 md:pb-0">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[var(--border-default)] bg-[var(--surface-base)] px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <span className="md:hidden">
              <AarviaLogo compact size={28} />
            </span>
            <h1 className="truncate font-heading text-lg font-bold text-white">{pageTitle}</h1>
            <span className="hidden sm:inline-flex rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-card)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-cyan)]">
              Semester 5
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative hidden sm:flex items-center">
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
              <input
                type="search"
                aria-label="Global search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search subjects, tasks, or ask AARVIA…"
                className="h-9 w-56 lg:w-80 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-card)] pl-9 pr-3 text-xs text-white placeholder:text-[var(--text-placeholder)] focus:border-[var(--border-focus)] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={cycleLanguage}
              aria-label={`Change language (current: ${language})`}
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-card)] px-2.5 text-xs font-semibold text-white hover:border-[var(--border-strong)] cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
              <span>{language}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('reminders')}
              aria-label={`Notifications (${reminderCount} active)`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:text-white cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              {reminderCount > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[var(--color-cyan)]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('settings')}
              aria-label="Open profile and settings"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(6,214,255,0.45)] bg-[var(--action-primary)] text-xs font-bold text-white cursor-pointer"
            >
              {SAMPLE_STUDENT.initials}
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main id="main-content" className="mx-auto w-full max-w-[1280px] flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

      {/* Mobile 5-Item Bottom Navigation (<768px) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed right-0 bottom-0 left-0 z-40 flex h-[72px] items-center justify-around border-t border-[var(--border-default)] bg-[var(--surface-sidebar)] px-2 md:hidden"
      >
        {[
          { id: 'home' as const, label: 'Home', route: 'dashboard' as NavRoute, icon: <Home className="h-5 w-5" /> },
          { id: 'chat' as const, label: 'Chat', route: 'companion' as NavRoute, icon: <MessageSquare className="h-5 w-5" /> },
          { id: 'planner' as const, label: 'Planner', route: 'studies' as NavRoute, icon: <Calendar className="h-5 w-5" /> },
          { id: 'growth' as const, label: 'Growth', route: 'career' as NavRoute, icon: <Briefcase className="h-5 w-5" /> },
          { id: 'profile' as const, label: 'Profile', route: 'memory' as NavRoute, icon: <User className="h-5 w-5" /> },
        ].map((item) => {
          const active = isMobileTabActive(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.route)}
              aria-current={active ? 'page' : undefined}
              className={[
                'flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-1 text-[11px] cursor-pointer',
                active ? 'font-semibold text-[var(--color-cyan)]' : 'text-[var(--text-secondary)]',
              ].join(' ')}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
