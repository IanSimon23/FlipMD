import { useState, useCallback, useEffect } from 'react';
import { open, save } from '@tauri-apps/plugin-dialog';
import { readTextFile, writeTextFile } from '@tauri-apps/plugin-fs';
import { listen } from '@tauri-apps/api/event';
import type { FileState } from '../types';
import { initialFileState } from '../types';

export function useFileOperations() {
  const [fileState, setFileState] = useState<FileState>(initialFileState);

  const updateContent = useCallback((content: string) => {
    setFileState(prev => ({
      ...prev,
      content,
      isDirty: content !== prev.originalContent,
    }));
  }, []);

  const openFile = useCallback(async (filePath?: string) => {
    // Warn about unsaved changes
    if (fileState.isDirty) {
      const confirmOpen = window.confirm(
        'You have unsaved changes. Do you want to discard them?'
      );
      if (!confirmOpen) return;
    }

    let path = filePath;

    if (!path) {
      const selected = await open({
        filters: [{ name: 'Markdown', extensions: ['md', 'markdown'] }],
        multiple: false,
      });

      if (!selected) return;
      path = selected as string;
    }

    const content = await readTextFile(path);
    setFileState({
      path,
      content,
      originalContent: content,
      isDirty: false,
    });
  }, [fileState.isDirty]);

  const saveFile = useCallback(async () => {
    let path = fileState.path;

    if (!path) {
      const selected = await save({
        filters: [{ name: 'Markdown', extensions: ['md', 'markdown'] }],
        defaultPath: 'untitled.md',
      });

      if (!selected) return;
      path = selected;
    }

    await writeTextFile(path, fileState.content);
    setFileState(prev => ({
      ...prev,
      path,
      originalContent: prev.content,
      isDirty: false,
    }));
  }, [fileState.path, fileState.content]);

  const newFile = useCallback(() => {
    if (fileState.isDirty) {
      const confirmNew = window.confirm(
        'You have unsaved changes. Do you want to discard them?'
      );
      if (!confirmNew) return;
    }

    setFileState(initialFileState);
  }, [fileState.isDirty]);

  // Listen for file open events from CLI
  useEffect(() => {
    // Only set up listener if running in Tauri context
    if (!('__TAURI_INTERNALS__' in window)) {
      return;
    }

    const unlisten = listen<string>('open-file', (event) => {
      openFile(event.payload);
    });

    return () => {
      unlisten.then(fn => fn());
    };
  }, [openFile]);

  return {
    fileState,
    updateContent,
    openFile,
    saveFile,
    newFile,
  };
}
