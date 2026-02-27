import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import 'react-image-crop/dist/ReactCrop.css';
import { Header } from './Header';
import { ExportModal, type ExportOptions } from './ExportModal';
import { useEditorHistory } from '../hooks/useEditorHistory';
import { useMaskDrawing } from '../hooks/useMaskDrawing';
import { usePanZoom } from '../hooks/usePanZoom';
import { useAiEdit } from '../hooks/useAiEdit';
import { useCrop } from '../hooks/useCrop';
import { downloadCanvas } from '../lib/downloadUtils';
import { PropertiesPanel } from './editor/PropertiesPanel';
import { CanvasViewport } from './editor/CanvasViewport';

interface EditorProps {
  imageFile: File | null;
  onReset: () => void;
}

export function Editor({ imageFile, onReset }: EditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [activeTool, setActiveTool] = useState<'adjust' | 'ai' | 'crop'>('adjust');
  
  const {
    image, setImage, filter, setFilter,
    history, historyIndex, originalEntry, initHistory, pushToHistory,
    undo, redo, canUndo, canRedo, jumpToHistory
  } = useEditorHistory();

  const [showOriginal, setShowOriginal] = useState(false);
  const [isComparing, setIsComparing] = useState(false);
  const [comparisonValue, setComparisonValue] = useState(50);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isTheaterMode, setIsTheaterMode] = useState(false);
  const [showPanel, setShowPanel] = useState(true);

  const {
    maskCanvasRef, isDrawing, brushSize, setBrushSize, hasMask,
    startDrawing, stopDrawing, draw, clearMask, checkMask
  } = useMaskDrawing(activeTool, image);

  const {
    mainRef, zoom, setZoom, pan, setPan, isPanning, isSpacePressed,
    handlePointerDown, handlePointerMove, handlePointerUp
  } = usePanZoom(stopDrawing);

  const {
    isProcessing,
    prompt,
    setPrompt,
    aiSubTool,
    setAiSubTool,
    aiInputs,
    setAiInputs,
    handleAiEdit,
    detectedPeople,
    handleDetectPeople,
    handleSelectPerson,
    isDetecting,
    confidenceThreshold,
    setConfidenceThreshold,
    selectedPersonIndex
  } = useAiEdit({
    image,
    activeTool,
    filter,
    canvasRef,
    hasMask,
    maskCanvasRef,
    pushToHistory,
    clearMask,
    checkMask
  });

  const {
    crop,
    setCrop,
    setCompletedCrop,
    aspect,
    handleAspectChange,
    handleCropComplete
  } = useCrop({
    image,
    imgRef,
    pushToHistory,
    setActiveTool,
    filter,
    activeTool
  });

  const displayImage = showOriginal && originalEntry ? originalEntry.image : image;
  const displayFilter = showOriginal && originalEntry ? originalEntry.filter : filter;

  const beforeEntry = historyIndex > 0 ? history[historyIndex - 1] : originalEntry;

  useEffect(() => {
    if (imageFile) {
      const img = new Image();
      img.src = URL.createObjectURL(imageFile);
      img.onload = () => {
        initHistory(img, { brightness: 100, contrast: 100, saturation: 100 });
      };
    }
  }, [imageFile, initHistory]);

  // Trigger automatic person detection when a new image is loaded
  useEffect(() => {
    if (image) {
      handleDetectPeople(true);
    }
  }, [image]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts if user is typing in an input or textarea
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      // Undo: Ctrl+Z or Cmd+Z
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        if (canUndo) undo();
      }
      
      // Redo: Ctrl+Y or Cmd+Y or Ctrl+Shift+Z
      if (((e.ctrlKey || e.metaKey) && e.key === 'y') || 
          ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'z')) {
        e.preventDefault();
        if (canRedo) redo();
      }

      // Brush size: [ (decrease) and ] (increase)
      if (activeTool === 'ai') {
        if (e.key === '[') {
          setBrushSize(prev => Math.max(10, prev - 5));
        } else if (e.key === ']') {
          setBrushSize(prev => Math.min(100, prev + 5));
        }
      }
      
      // Theater mode: F
      if (e.key.toLowerCase() === 'f') {
        setIsTheaterMode(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canUndo, canRedo, undo, redo, activeTool, setBrushSize]);

  useEffect(() => {
    if (displayImage && canvasRef.current && activeTool !== 'crop') {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        canvas.width = displayImage.width;
        canvas.height = displayImage.height;
        
        // Apply filters
        ctx.filter = `brightness(${displayFilter.brightness}%) contrast(${displayFilter.contrast}%) saturate(${displayFilter.saturation}%)`;
        ctx.drawImage(displayImage, 0, 0);
      }
    }
  }, [displayImage, displayFilter, activeTool]);

  const handleDownload = (options: ExportOptions) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    downloadCanvas(canvas, options);
  };

  return (
    <>
      {!isTheaterMode && (
        <Header 
          canUndo={historyIndex > 0}
          canRedo={historyIndex < history.length - 1}
          onUndo={undo}
          onRedo={redo}
          onExport={() => setIsExportModalOpen(true)}
          history={history}
          historyIndex={historyIndex}
          jumpToHistory={jumpToHistory}
        />
      )}
      <div className="flex flex-col md:flex-row flex-1 overflow-hidden w-full relative">
        {/* Main Canvas Area */}
        <CanvasViewport
          mainRef={mainRef}
          handlePointerDown={handlePointerDown}
          handlePointerMove={handlePointerMove}
          handlePointerUp={handlePointerUp}
          image={image}
          zoom={zoom}
          setZoom={setZoom}
          setPan={setPan}
          isTheaterMode={isTheaterMode}
          setIsTheaterMode={setIsTheaterMode}
          historyIndex={historyIndex}
          filter={filter}
          setShowOriginal={setShowOriginal}
          pan={pan}
          isPanning={isPanning}
          isSpacePressed={isSpacePressed}
          activeTool={activeTool}
          setActiveTool={setActiveTool}
          onReset={onReset}
          showPanel={showPanel}
          setShowPanel={setShowPanel}
          crop={crop}
          setCrop={setCrop}
          setCompletedCrop={setCompletedCrop}
          aspect={aspect}
          imgRef={imgRef}
          displayImage={displayImage}
          displayFilter={displayFilter}
          canvasRef={canvasRef}
          maskCanvasRef={maskCanvasRef}
          startDrawing={startDrawing}
          draw={draw}
          stopDrawing={stopDrawing}
          isProcessing={isProcessing}
          detectedPeople={detectedPeople}
          handleSelectPerson={handleSelectPerson}
          selectedPersonIndex={selectedPersonIndex}
          isComparing={isComparing}
          setIsComparing={setIsComparing}
          comparisonValue={comparisonValue}
          setComparisonValue={setComparisonValue}
          beforeEntry={beforeEntry}
        />

        {/* Floating Properties Panel */}
        {!isTheaterMode && (
          <AnimatePresence>
            {showPanel && (
              <motion.div 
                initial={{ opacity: 0, x: 20, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 20, scale: 0.95 }}
                className="absolute top-6 right-6 bottom-6 z-30 pointer-events-none"
              >
                <div className="h-full pointer-events-auto">
                  <PropertiesPanel
                    activeTool={activeTool}
                    filter={filter}
                    setFilter={setFilter}
                    aspect={aspect}
                    handleAspectChange={handleAspectChange}
                    handleCropComplete={handleCropComplete}
                    setActiveTool={setActiveTool}
                    aiSubTool={aiSubTool}
                    setAiSubTool={setAiSubTool}
                    aiInputs={aiInputs}
                    setAiInputs={setAiInputs}
                    brushSize={brushSize}
                    setBrushSize={setBrushSize}
                    hasMask={hasMask}
                    clearMask={clearMask}
                    prompt={prompt}
                    setPrompt={setPrompt}
                    handleAiEdit={handleAiEdit}
                    isProcessing={isProcessing}
                    handleDetectPeople={handleDetectPeople}
                    isDetecting={isDetecting}
                    confidenceThreshold={confidenceThreshold}
                    setConfidenceThreshold={setConfidenceThreshold}
                    onClose={() => setShowPanel(false)}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
      <ExportModal 
        isOpen={isExportModalOpen} 
        onClose={() => setIsExportModalOpen(false)} 
        onExport={handleDownload} 
        imageWidth={image?.width || 0}
        imageHeight={image?.height || 0}
      />
    </>
  );
}
