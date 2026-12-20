import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useBlocker } from 'react-router-dom';

interface PendingDiscard {
  discard: () => void;
  cancel: () => void;
}

interface UnsavedChangesContextValue {
  requestDiscard: (discard: () => void, cancel?: () => void) => void;
}

const UnsavedChangesContext = createContext<UnsavedChangesContextValue | null>(null);

export function UnsavedChangesProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<PendingDiscard | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const keepEditing = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);

  const requestDiscard = useCallback((discard: () => void, cancel = () => {}) => {
    trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setPending({ discard, cancel });
  }, []);

  function close(shouldDiscard: boolean) {
    const action = shouldDiscard ? pending?.discard : pending?.cancel;
    setPending(null);
    action?.();
    window.requestAnimationFrame(() => trigger.current?.focus());
  }

  useEffect(() => {
    if (!pending) return;
    keepEditing.current?.focus();
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        close(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const buttons = dialog.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)');
      if (!buttons?.length) return;
      if (event.shiftKey && document.activeElement === buttons[0]) {
        event.preventDefault();
        buttons[buttons.length - 1].focus();
      } else if (!event.shiftKey && document.activeElement === buttons[buttons.length - 1]) {
        event.preventDefault();
        buttons[0].focus();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [pending]);

  return (
    <UnsavedChangesContext.Provider value={useMemo(() => ({ requestDiscard }), [requestDiscard])}>
      {children}
      {pending && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 py-6" role="presentation">
          <div ref={dialog} role="alertdialog" aria-modal="true" aria-labelledby="unsaved-title" aria-describedby="unsaved-description" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 id="unsaved-title" className="font-display text-xl font-extrabold text-[var(--ink-primary)]">Sair sem salvar?</h2>
            <p id="unsaved-description" className="mt-2 text-base leading-relaxed text-[var(--ink-secondary)]">As alterações deste rascunho serão perdidas.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button ref={keepEditing} type="button" onClick={() => close(false)} className="min-h-11 flex-1 rounded-xl bg-[var(--brand-teal)] px-4 py-2.5 text-sm font-bold text-white">Continuar editando</button>
              <button type="button" onClick={() => close(true)} className="min-h-11 flex-1 rounded-xl border border-[var(--alert-coral)] px-4 py-2.5 text-sm font-bold text-[var(--alert-coral)]">Descartar e sair</button>
            </div>
          </div>
        </div>
      )}
    </UnsavedChangesContext.Provider>
  );
}

export function useUnsavedChangesGuard(isDirty: boolean) {
  const context = useContext(UnsavedChangesContext);
  if (!context) throw new Error('useUnsavedChangesGuard precisa de UnsavedChangesProvider.');
  const requestDiscard = context.requestDiscard;
  const skipNextNavigation = useRef(false);
  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    isDirty && !skipNextNavigation.current &&
    `${currentLocation.pathname}${currentLocation.search}` !== `${nextLocation.pathname}${nextLocation.search}`,
  );

  useEffect(() => {
    if (isDirty) skipNextNavigation.current = false;
  }, [isDirty]);

  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    requestDiscard(
      () => blocker.proceed(),
      () => blocker.reset(),
    );
  }, [blocker.state, requestDiscard]);

  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);

  function confirmDiscard(action: () => void) {
    if (!isDirty) {
      action();
      return;
    }
    requestDiscard(action);
  }

  return { confirmDiscard, allowNavigation: () => { skipNextNavigation.current = true; } };
}
