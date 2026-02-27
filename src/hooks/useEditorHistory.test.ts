import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useEditorHistory } from './useEditorHistory';

describe('useEditorHistory', () => {
  const mockImage = { src: 'test-image.jpg' } as HTMLImageElement;
  const mockFilter = { brightness: 100, contrast: 100, saturation: 100 };

  it('initializes with default state', () => {
    const { result } = renderHook(() => useEditorHistory());
    
    expect(result.current.image).toBeNull();
    expect(result.current.history).toEqual([]);
    expect(result.current.historyIndex).toBe(-1);
    expect(result.current.canUndo).toBe(false);
    expect(result.current.canRedo).toBe(false);
  });

  it('initializes history correctly', () => {
    const { result } = renderHook(() => useEditorHistory());

    act(() => {
      result.current.initHistory(mockImage, mockFilter);
    });

    expect(result.current.image).toBe(mockImage);
    expect(result.current.filter).toEqual(mockFilter);
    expect(result.current.history).toHaveLength(1);
    expect(result.current.historyIndex).toBe(0);
    expect(result.current.canUndo).toBe(false);
    expect(result.current.canRedo).toBe(false);
  });

  it('pushes new state to history', () => {
    const { result } = renderHook(() => useEditorHistory());

    act(() => {
      result.current.initHistory(mockImage, mockFilter);
    });

    const newFilter = { ...mockFilter, brightness: 150 };
    
    act(() => {
      result.current.pushToHistory(mockImage, newFilter);
    });

    expect(result.current.history).toHaveLength(2);
    expect(result.current.historyIndex).toBe(1);
    expect(result.current.filter).toEqual(newFilter);
    expect(result.current.canUndo).toBe(true);
    expect(result.current.canRedo).toBe(false);
  });

  it('handles undo and redo', () => {
    const { result } = renderHook(() => useEditorHistory());

    act(() => {
      result.current.initHistory(mockImage, mockFilter);
    });

    const newFilter = { ...mockFilter, brightness: 150 };
    
    act(() => {
      result.current.pushToHistory(mockImage, newFilter);
    });

    // Undo
    act(() => {
      result.current.undo();
    });

    expect(result.current.historyIndex).toBe(0);
    expect(result.current.filter).toEqual(mockFilter);
    expect(result.current.canUndo).toBe(false);
    expect(result.current.canRedo).toBe(true);

    // Redo
    act(() => {
      result.current.redo();
    });

    expect(result.current.historyIndex).toBe(1);
    expect(result.current.filter).toEqual(newFilter);
    expect(result.current.canUndo).toBe(true);
    expect(result.current.canRedo).toBe(false);
  });

  it('truncates history when pushing new state after undo', () => {
    const { result } = renderHook(() => useEditorHistory());

    act(() => {
      result.current.initHistory(mockImage, mockFilter);
    });

    const filter2 = { ...mockFilter, brightness: 120 };
    const filter3 = { ...mockFilter, brightness: 140 };

    act(() => {
      result.current.pushToHistory(mockImage, filter2);
    });

    act(() => {
      result.current.undo();
    });

    // Push new state (filter3) instead of redoing filter2
    act(() => {
      result.current.pushToHistory(mockImage, filter3);
    });

    expect(result.current.history).toHaveLength(2);
    expect(result.current.history[1].filter).toEqual(filter3);
    expect(result.current.historyIndex).toBe(1);
    expect(result.current.canRedo).toBe(false);
  });
});
