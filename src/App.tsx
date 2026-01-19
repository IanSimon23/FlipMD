import { useFileOperations } from './hooks/useFileOperations';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import './App.css';

function App() {
  const { fileState, updateContent, openFile, saveFile, newFile } = useFileOperations();

  useKeyboardShortcuts({
    onSave: saveFile,
    onOpen: () => openFile(),
    onNew: newFile,
  });

  const fileName = fileState.path
    ? fileState.path.split(/[/\\]/).pop()
    : 'Untitled';
  const title = fileState.isDirty ? `* ${fileName}` : fileName;

  return (
    <div className="app">
      <div className="toolbar">
        <button onClick={newFile} title="New (Ctrl+N)">New</button>
        <button onClick={() => openFile()} title="Open (Ctrl+O)">Open</button>
        <button onClick={saveFile} title="Save (Ctrl+S)">Save</button>
        <span className="file-name">{title}</span>
      </div>
      <textarea
        className="editor"
        value={fileState.content}
        onChange={(e) => updateContent(e.target.value)}
        placeholder="Start typing markdown..."
        spellCheck={false}
      />
    </div>
  );
}

export default App;
