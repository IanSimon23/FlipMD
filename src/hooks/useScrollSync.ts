import { useRef, useCallback } from 'react';

export function useScrollSync() {
  const isSyncingRef = useRef(false);

  const syncScroll = useCallback((
    sourceElement: HTMLElement,
    targetElement: HTMLElement | null
  ) => {
    if (!targetElement || isSyncingRef.current) return;

    const sourceScrollHeight = sourceElement.scrollHeight - sourceElement.clientHeight;
    if (sourceScrollHeight <= 0) return;

    const scrollPercentage = sourceElement.scrollTop / sourceScrollHeight;
    const targetScrollHeight = targetElement.scrollHeight - targetElement.clientHeight;
    const targetScrollTop = scrollPercentage * targetScrollHeight;

    isSyncingRef.current = true;
    targetElement.scrollTop = targetScrollTop;

    // Reset flag after a short delay to allow the scroll to complete
    requestAnimationFrame(() => {
      isSyncingRef.current = false;
    });
  }, []);

  return { syncScroll };
}
