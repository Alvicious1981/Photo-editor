import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useAiEdit } from './useAiEdit';
import * as geminiService from '../services/geminiService';
import * as utils from '../lib/utils';

// Mock dependencies
vi.mock('../services/geminiService');
vi.mock('../lib/utils');

describe('useAiEdit', () => {
  const mockImage = { width: 100, height: 100 } as HTMLImageElement;
  const mockCanvasRef = { current: document.createElement('canvas') };
  const mockMaskCanvasRef = { current: document.createElement('canvas') };
  const mockPushToHistory = vi.fn();
  const mockClearMask = vi.fn();
  const mockCheckMask = vi.fn();

  const defaultProps = {
    image: mockImage,
    activeTool: 'ai' as const,
    filter: { brightness: 100, contrast: 100, saturation: 100 },
    canvasRef: mockCanvasRef,
    hasMask: false,
    maskCanvasRef: mockMaskCanvasRef,
    pushToHistory: mockPushToHistory,
    clearMask: mockClearMask,
    checkMask: mockCheckMask,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    // Mock utils
    (utils.getDownscaledBase64 as any).mockReturnValue('mockBase64');
    
    // Mock global Image constructor
    global.Image = class {
      onload: () => void = () => {};
      onerror: () => void = () => {};
      src: string = '';
      constructor() {
        setTimeout(() => this.onload(), 0);
      }
    } as any;
  });

  it('initializes with default state', () => {
    const { result } = renderHook(() => useAiEdit(defaultProps));
    expect(result.current.isProcessing).toBe(false);
    expect(result.current.aiSubTool).toBe('menu');
  });

  it('updates aiSubTool', () => {
    const { result } = renderHook(() => useAiEdit(defaultProps));
    act(() => {
      result.current.setAiSubTool('style');
    });
    expect(result.current.aiSubTool).toBe('style');
  });

  it('handles AI edit success', async () => {
    (geminiService.generateImageEdit as any).mockResolvedValue({
      images: ['data:image/jpeg;base64,result'],
    });

    const { result } = renderHook(() => useAiEdit(defaultProps));

    // Set up inputs
    act(() => {
      result.current.setAiSubTool('style');
      result.current.setAiInputs(prev => ({ ...prev, style: 'Anime' }));
      result.current.setPrompt('Test prompt'); // Though prompt state isn't used directly if subtool logic overrides it, let's see.
      // Actually logic uses `prompt` state as base, but overrides `finalPrompt` based on subtool.
      // If subtool is 'style', it ignores `prompt` state and uses template.
    });

    await act(async () => {
      await result.current.handleAiEdit();
    });

    await waitFor(() => {
      expect(geminiService.generateImageEdit).toHaveBeenCalled();
      expect(mockPushToHistory).toHaveBeenCalled();
      expect(mockClearMask).toHaveBeenCalled();
    });
  });

  it('handles AI edit failure', async () => {
    (geminiService.generateImageEdit as any).mockRejectedValue(new Error('API Error'));
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    const { result } = renderHook(() => useAiEdit(defaultProps));

    act(() => {
      result.current.setAiSubTool('style');
    });

    await act(async () => {
      await result.current.handleAiEdit();
    });

    expect(result.current.isProcessing).toBe(false);
    expect(consoleSpy).toHaveBeenCalled();
    expect(alertSpy).toHaveBeenCalledWith(expect.stringContaining('AI Edit failed'));
  });
});
