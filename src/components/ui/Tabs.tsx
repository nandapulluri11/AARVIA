import React from 'react';

export interface TabItem {
  id: string;
  label: string;
}

export const Tabs: React.FC<{
  tabs: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  ariaLabel: string;
}> = ({ tabs, activeId, onChange, ariaLabel }) => {
  return (
    <div role="tablist" aria-label={ariaLabel} className="flex flex-wrap gap-1 border-b border-[var(--border-default)]">
      {tabs.map((tab) => {
        const active = tab.id === activeId;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={[
              'relative px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer',
              active
                ? 'font-semibold text-white'
                : 'text-[var(--text-secondary)] hover:text-white',
            ].join(' ')}
          >
            {tab.label}
            {active && (
              <span
                aria-hidden="true"
                className="absolute right-2 bottom-0 left-2 h-[3px] rounded-full bg-[var(--color-cyan)]"
              />
            )}
          </button>
        );
      })}
    </div>
  );
};
