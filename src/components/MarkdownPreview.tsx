import { useMemo, forwardRef } from 'react';
import { marked } from 'marked';

interface MarkdownPreviewProps {
  content: string;
  onScroll?: (element: HTMLElement) => void;
}

export const MarkdownPreview = forwardRef<HTMLDivElement, MarkdownPreviewProps>(
  function MarkdownPreview({ content, onScroll }, ref) {
    const html = useMemo(() => {
      return marked.parse(content, { async: false }) as string;
    }, [content]);

    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
      if (onScroll) {
        onScroll(e.currentTarget);
      }
    };

    return (
      <div
        ref={ref}
        className="preview"
        dangerouslySetInnerHTML={{ __html: html }}
        onScroll={handleScroll}
      />
    );
  }
);
