import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Editor } from './Editor';

// Mock child components
vi.mock('./Header', () => ({
  Header: ({ onUndo, onRedo, onExport }: any) => (
    <div data-testid="header">
      <button onClick={onUndo}>Undo</button>
      <button onClick={onRedo}>Redo</button>
      <button onClick={onExport}>Export</button>
    </div>
  ),
}));

vi.mock('./Sidebar', () => ({
  Sidebar: ({ activeTool, setActiveTool }: any) => (
    <div data-testid="sidebar">
      <button onClick={() => setActiveTool('adjust')}>Adjust</button>
      <button onClick={() => setActiveTool('ai')}>AI</button>
      <button onClick={() => setActiveTool('crop')}>Crop</button>
    </div>
  ),
}));

vi.mock('./ExportModal', () => ({
  ExportModal: ({ isOpen, onClose, onExport }: any) => (
    isOpen ? (
      <div data-testid="export-modal">
        <button onClick={onClose}>Close</button>
        <button onClick={() => onExport({ format: 'png', quality: 1 })}>Confirm Export</button>
      </div>
    ) : null
  ),
}));

vi.mock('./editor/PropertiesPanel', () => ({
  PropertiesPanel: ({ activeTool, handleAiEdit }: any) => (
    <div data-testid="properties-panel">
      {activeTool === 'ai' && <button onClick={handleAiEdit}>Generate</button>}
    </div>
  ),
}));

vi.mock('./editor/CanvasViewport', () => ({
  CanvasViewport: ({ canvasRef }: any) => {
    const React = require('react');
    React.useEffect(() => {
      if (canvasRef) {
        canvasRef.current = document.createElement('canvas');
      }
    }, [canvasRef]);
    return <div data-testid="canvas-viewport" />;
  },
}));

// Mock hooks
const { mockDownloadCanvas, mockUndo, mockRedo, mockHandleAiEdit } = vi.hoisted(() => ({
  mockDownloadCanvas: vi.fn(),
  mockUndo: vi.fn(),
  mockRedo: vi.fn(),
  mockHandleAiEdit: vi.fn(),
}));

vi.mock('../hooks/useEditorHistory', () => ({
  useEditorHistory: () => ({
    image: { width: 100, height: 100 },
    filter: {},
    history: [],
    historyIndex: 0,
    initHistory: vi.fn(),
    undo: mockUndo,
    redo: mockRedo,
    canUndo: true,
    canRedo: true,
  }),
}));

vi.mock('../hooks/useMaskDrawing', () => ({
  useMaskDrawing: () => ({
    maskCanvasRef: { current: null },
    isDrawing: false,
    brushSize: 20,
    setBrushSize: vi.fn(),
    hasMask: false,
    startDrawing: vi.fn(),
    stopDrawing: vi.fn(),
    draw: vi.fn(),
    clearMask: vi.fn(),
    checkMask: vi.fn(),
  }),
}));

vi.mock('../hooks/usePanZoom', () => ({
  usePanZoom: () => ({
    mainRef: { current: null },
    zoom: 1,
    setZoom: vi.fn(),
    pan: { x: 0, y: 0 },
    setPan: vi.fn(),
    isPanning: false,
    isSpacePressed: false,
    handlePointerDown: vi.fn(),
    handlePointerMove: vi.fn(),
    handlePointerUp: vi.fn(),
  }),
}));

vi.mock('../hooks/useAiEdit', () => ({
  useAiEdit: () => ({
    isProcessing: false,
    prompt: '',
    setPrompt: vi.fn(),
    aiSubTool: 'menu',
    setAiSubTool: vi.fn(),
    aiInputs: {},
    setAiInputs: vi.fn(),
    handleAiEdit: mockHandleAiEdit,
    detectedPeople: [],
    handleDetectPeople: vi.fn(),
    handleSelectPerson: vi.fn(),
  }),
}));

vi.mock('../hooks/useCrop', () => ({
  useCrop: () => ({
    crop: null,
    setCrop: vi.fn(),
    setCompletedCrop: vi.fn(),
    aspect: 1,
    handleAspectChange: vi.fn(),
    handleCropComplete: vi.fn(),
  }),
}));

vi.mock('../lib/downloadUtils', () => ({
  downloadCanvas: mockDownloadCanvas,
}));

describe('Editor', () => {
  const mockImageFile = new File(['dummy'], 'test.png', { type: 'image/png' });
  const mockOnReset = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    global.URL.createObjectURL = vi.fn(() => 'blob:test');
    global.Image = class {
      onload: () => void = () => {};
      src: string = '';
    } as any;
  });

  it('renders all main components', () => {
    render(<Editor imageFile={mockImageFile} onReset={mockOnReset} />);
    
    expect(screen.getByTestId('header')).toBeInTheDocument();
    expect(screen.getByTestId('sidebar')).toBeInTheDocument();
    expect(screen.getByTestId('canvas-viewport')).toBeInTheDocument();
    expect(screen.getByTestId('properties-panel')).toBeInTheDocument();
  });

  it('handles tool switching', () => {
    render(<Editor imageFile={mockImageFile} onReset={mockOnReset} />);
    
    fireEvent.click(screen.getByText('AI'));
    // We can verify activeTool state indirectly via PropertiesPanel props if we updated the mock to display it,
    // or just assume it works if no error. 
    // Ideally we should check if PropertiesPanel receives the new activeTool.
    // But since we mocked it to show "Generate" button only when activeTool is 'ai':
    expect(screen.getByText('Generate')).toBeInTheDocument();
    
    fireEvent.click(screen.getByText('Adjust'));
    expect(screen.queryByText('Generate')).not.toBeInTheDocument();
  });

  it('calls undo and redo from header', () => {
    render(<Editor imageFile={mockImageFile} onReset={mockOnReset} />);
    
    fireEvent.click(screen.getByText('Undo'));
    expect(mockUndo).toHaveBeenCalled();
    
    fireEvent.click(screen.getByText('Redo'));
    expect(mockRedo).toHaveBeenCalled();
  });

  it('calls handleAiEdit from properties panel', () => {
    render(<Editor imageFile={mockImageFile} onReset={mockOnReset} />);
    
    fireEvent.click(screen.getByText('AI'));
    fireEvent.click(screen.getByText('Generate'));
    
    expect(mockHandleAiEdit).toHaveBeenCalled();
  });

  it('handles export flow', () => {
    render(<Editor imageFile={mockImageFile} onReset={mockOnReset} />);
    
    fireEvent.click(screen.getByText('Export'));
    expect(screen.getByTestId('export-modal')).toBeInTheDocument();
    
    fireEvent.click(screen.getByText('Confirm Export'));
    expect(mockDownloadCanvas).toHaveBeenCalled();
  });
});
