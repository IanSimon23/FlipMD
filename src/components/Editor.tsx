import { useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import { EditorState } from '@codemirror/state';
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { markdown } from '@codemirror/lang-markdown';
import { syntaxHighlighting, defaultHighlightStyle } from '@codemirror/language';
import { searchKeymap, highlightSelectionMatches } from '@codemirror/search';

interface EditorProps {
  content: string;
  onChange: (content: string) => void;
  onScroll?: (scroller: HTMLElement) => void;
}

export interface EditorHandle {
  getScroller: () => HTMLElement | null;
}

export const Editor = forwardRef<EditorHandle, EditorProps>(
  function Editor({ content, onChange, onScroll }, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const viewRef = useRef<EditorView | null>(null);

    useImperativeHandle(ref, () => ({
      getScroller: () => {
        return viewRef.current?.scrollDOM ?? null;
      },
    }));

    // Initialize CodeMirror
    useEffect(() => {
      if (!containerRef.current) return;

      const updateListener = EditorView.updateListener.of((update) => {
        if (update.docChanged) {
          onChange(update.state.doc.toString());
        }
      });

      const scrollListener = EditorView.domEventHandlers({
        scroll: (event) => {
          if (onScroll && event.target instanceof HTMLElement) {
            onScroll(event.target);
          }
          return false;
        },
      });

      const state = EditorState.create({
        doc: content,
        extensions: [
          lineNumbers(),
          highlightActiveLine(),
          highlightActiveLineGutter(),
          history(),
          markdown(),
          syntaxHighlighting(defaultHighlightStyle),
          highlightSelectionMatches(),
          keymap.of([
            ...defaultKeymap,
            ...historyKeymap,
            ...searchKeymap,
          ]),
          updateListener,
          scrollListener,
          EditorView.lineWrapping,
          EditorView.theme({
            '&': {
              height: '100%',
              fontSize: '14px',
            },
            '.cm-scroller': {
              fontFamily: "'Consolas', 'Monaco', 'Courier New', monospace",
              lineHeight: '1.6',
            },
            '.cm-content': {
              padding: '16px 0',
            },
            '.cm-gutters': {
              backgroundColor: '#f8f8f8',
              borderRight: '1px solid #ddd',
              color: '#999',
            },
            '.cm-activeLineGutter': {
              backgroundColor: '#e8e8e8',
            },
            '.cm-activeLine': {
              backgroundColor: '#f5f5f5',
            },
          }),
        ],
      });

      const view = new EditorView({
        state,
        parent: containerRef.current,
      });

      viewRef.current = view;

      return () => {
        view.destroy();
        viewRef.current = null;
      };
    }, []); // Only run once on mount

    // Update content when it changes externally (file open)
    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;

      const currentContent = view.state.doc.toString();
      if (content !== currentContent) {
        view.dispatch({
          changes: {
            from: 0,
            to: currentContent.length,
            insert: content,
          },
        });
      }
    }, [content]);

    return <div ref={containerRef} className="editor" />;
  }
);
