import { useState, useCallback, useEffect } from 'react';
import { useFileOperations } from './hooks/useFileOperations';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { MarkdownPreview } from './components/MarkdownPreview';
import type { ViewMode } from './types';
import './App.css';

function App() {
  const { fileState, updateContent, openFile, saveFile, newFile } = useFileOperations();
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [autoSave, setAutoSave] = useState(true);

  const cycleViewMode = useCallback(() => {
    setViewMode(prev => {
      if (prev === 'raw') return 'split';
      if (prev === 'split') return 'rendered';
      return 'raw';
    });
  }, []);

  // Auto-save on window blur
  useEffect(() => {
    const handleBlur = () => {
      if (autoSave && fileState.isDirty && fileState.path) {
        saveFile();
      }
    };

    window.addEventListener('blur', handleBlur);
    return () => window.removeEventListener('blur', handleBlur);
  }, [autoSave, fileState.isDirty, fileState.path, saveFile]);

  useKeyboardShortcuts({
    onSave: saveFile,
    onOpen: () => openFile(),
    onNew: newFile,
    onToggleView: cycleViewMode,
  });

  const fileName = fileState.path
    ? fileState.path.split(/[/\\]/).pop()
    : 'Untitled';
  const title = fileState.isDirty ? `* ${fileName}` : fileName;

  const showEditor = viewMode === 'raw' || viewMode === 'split';
  const showPreview = viewMode === 'rendered' || viewMode === 'split';

  return (
    <div className="app">
      <div className="toolbar">
        <button onClick={newFile} title="New (Ctrl+N)">New</button>
        <button onClick={() => openFile()} title="Open (Ctrl+O)">Open</button>
        <button onClick={saveFile} title="Save (Ctrl+S)">Save</button>
        <div className="toolbar-separator" />
        <div className="view-toggle">
          <button
            onClick={() => setViewMode('raw')}
            className={viewMode === 'raw' ? 'active' : ''}
            title="Raw view (Ctrl+E)"
          >
            Raw
          </button>
          <button
            onClick={() => setViewMode('split')}
            className={viewMode === 'split' ? 'active' : ''}
            title="Split view (Ctrl+E)"
          >
            Split
          </button>
          <button
            onClick={() => setViewMode('rendered')}
            className={viewMode === 'rendered' ? 'active' : ''}
            title="Preview view (Ctrl+E)"
          >
            Preview
          </button>
        </div>
        <div className="toolbar-separator" />
        <label className="auto-save-toggle" title="Auto-save when window loses focus">
          <input
            type="checkbox"
            checked={autoSave}
            onChange={(e) => setAutoSave(e.target.checked)}
          />
          Auto-save
        </label>
        <span className="file-name">{title}</span>
      </div>
      <div className={`content ${viewMode}`}>
        {showEditor && (
          <textarea
            className="editor"
            value={fileState.content}
            onChange={(e) => updateContent(e.target.value)}
            placeholder="Start typing markdown..."
            spellCheck={false}
          />
        )}
        {showPreview && (
          <MarkdownPreview content={fileState.content} />
        )}
      </div>
    </div>
  );
}

export default App;
