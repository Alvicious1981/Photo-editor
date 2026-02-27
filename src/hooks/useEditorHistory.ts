import { useState, useCallback } from 'react';

export interface FilterState {
  brightness: number;
  contrast: number;
  saturation: number;
}

export interface HistoryEntry {
  image: HTMLImageElement;
  filter: FilterState;
}

export function useEditorHistory() {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [filter, setFilter] = useState<FilterState>({ brightness: 100, contrast: 100, saturation: 100 });
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const initHistory = useCallback((newImage: HTMLImageElement, initialFilter: FilterState) => {
    setImage(newImage);
    setFilter(initialFilter);
    setHistory([{ image: newImage, filter: initialFilter }]);
    setHistoryIndex(0);
  }, []);

  const pushToHistory = useCallback((newImage: HTMLImageElement, newFilter: FilterState) => {
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push({ image: newImage, filter: newFilter });
      setHistoryIndex(newHistory.length - 1);
      return newHistory;
    });
    setImage(newImage);
    setFilter(newFilter);
  }, [historyIndex]);

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      setHistoryIndex(prevIndex);
      setImage(history[prevIndex].image);
      setFilter(history[prevIndex].filter);
    }
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setImage(history[nextIndex].image);
      setFilter(history[nextIndex].filter);
    }
  }, [history, historyIndex]);

  const jumpToHistory = useCallback((index: number) => {
    if (index >= 0 && index < history.length) {
      setHistoryIndex(index);
      setImage(history[index].image);
      setFilter(history[index].filter);
    }
  }, [history]);

  const originalEntry = history.length > 0 ? history[0] : null;

  return {
    image,
    setImage,
    filter,
    setFilter,
    history,
    historyIndex,
    originalEntry,
    initHistory,
    pushToHistory,
    undo,
    redo,
    jumpToHistory,
    canUndo: historyIndex > 0,
    canRedo: historyIndex < history.length - 1
  };
}
