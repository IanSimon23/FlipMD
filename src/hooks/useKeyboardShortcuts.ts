import { useEffect } from 'react';

interface KeyboardShortcutHandlers {
  onSave: () => void;
  onOpen: () => void;
  onNew: () => void;
  onToggleView: () => void;
}

export function useKeyboardShortcuts({
  onSave,
  onOpen,
  onNew,
  onToggleView,
}: KeyboardShortcutHandlers) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key.toLowerCase()) {
          case 's':
            e.preventDefault();
            onSave();
            break;
          case 'o':
            e.preventDefault();
            onOpen();
            break;
          case 'n':
            e.preventDefault();
            onNew();
            break;
          case 'e':
            e.preventDefault();
            onToggleView();
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onSave, onOpen, onNew, onToggleView]);
}
