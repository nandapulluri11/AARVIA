# AARVIA Component Implementation Reference v1.0

**Phase:** 2.7 · **Date:** December 3, 2026

| Component | File | Variants / Props | Accessibility Features |
|---|---|---|---|
| **Button** | `src/components/ui/Button.tsx` | `primary`, `secondary`, `tertiary`, `ghost`, `destructive`, `icon`; `sm`/`md`/`lg`; `loading`, `fullWidth` | `aria-disabled`, `aria-busy`, 2px focus ring |
| **Card** | `src/components/ui/Card.tsx` | `elevated`, `accentColor` (`cyan`, `blue`, `success`, `warning`, `error`), `padded` | Semantic surface contrast (`#122746` / `#172D50`) |
| **Badge** | `src/components/ui/Badge.tsx` | `success`, `warning`, `error`, `info`, `neutral`, `cyan` | Pairs color with `✓`, `⚠`, `✕`, `ℹ` symbols |
| **ProgressBar** | `src/components/ui/ProgressBar.tsx` | `gradient`, `blue`, `success`, `warning`; `showPercent` | `role="progressbar"`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax` |
| **Input & Toggle** | `src/components/ui/Input.tsx` | `label`, `error`, `helperText`, `leftIcon`; `Toggle` (`checked`, `onChange`) | `htmlFor` label binding, `aria-invalid`, `role="alert"` errors, `role="switch"` + `aria-checked` |
| **Modal** | `src/components/ui/Modal.tsx` | `open`, `onClose`, `title`, `description`, `footer` | `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `Escape` key handler |
| **Tabs** | `src/components/ui/Tabs.tsx` | `tabs`, `activeId`, `onChange`, `ariaLabel` | `role="tablist"`, `role="tab"`, `aria-selected` |
| **ToastRegion** | `src/components/ui/Toast.tsx` | `toasts`, `onDismiss` | `aria-live="polite"`, `role="status"` |
| **AIActionApprovalCard** | `src/components/ai/AIActionApprovalCard.tsx` | `proposal` (`suggested` → `pending_approval` → `approved` → `executing` → `completed`/`failed`/`cancelled`) | `aria-live="polite"`, explicit `⚠ Not yet saved` before approval |
| **AppShell** | `src/components/layout/AppShell.tsx` | Desktop `260px` sidebar, Tablet `64px` rail, Mobile `72px` bottom nav | Skip-to-content link, `<header>`, `<nav>`, `<main>`, `aria-current="page"` |
