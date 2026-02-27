import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ZoomIn, ZoomOut, Maximize, Minimize, Eye, Loader2, Sliders, Crop as CropIcon, Wand2, Eraser } from 'lucide-react';
import { cn } from '../../lib/utils';
import ReactCrop, { type Crop, type PixelCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';

interface CanvasViewportProps {
  mainRef: React.RefObject<HTMLElement | null>;
  handlePointerDown: (e: React.PointerEvent) => void;
  handlePointerMove: (e: React.PointerEvent) => void;
  handlePointerUp: (e: React.PointerEvent) => void;
  image: HTMLImageElement | null;
  zoom: number;
  setZoom: (zoom: number | ((prev: number) => number)) => void;
  setPan: (pan: { x: number; y: number }) => void;
  isTheaterMode: boolean;
  setIsTheaterMode: (mode: boolean | ((prev: boolean) => boolean)) => void;
  historyIndex: number;
  filter: { brightness: number; contrast: number; saturation: number };
  setShowOriginal: (show: boolean) => void;
  pan: { x: number; y: number };
  isPanning: boolean;
  isSpacePressed: boolean;
  crop: Crop | undefined;
  setCrop: (crop: Crop) => void;
  setCompletedCrop: (crop: PixelCrop) => void;
  aspect: number | undefined;
  imgRef: React.RefObject<HTMLImageElement | null>;
  displayImage: HTMLImageElement | null;
  displayFilter: { brightness: number; contrast: number; saturation: number };
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  maskCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  startDrawing: (e: any) => void;
  draw: (e: any) => void;
  stopDrawing: () => void;
  isProcessing: boolean;
  detectedPeople?: { box_2d: number[]; confidence: number }[];
  handleSelectPerson?: (box: number[], index: number) => void;
  selectedPersonIndex?: number | null;
  isComparing?: boolean;
  setIsComparing?: (val: boolean) => void;
  comparisonValue?: number;
  setComparisonValue?: (val: number) => void;
  beforeEntry?: { image: HTMLImageElement; filter: { brightness: number; contrast: number; saturation: number } } | null;
  activeTool: 'adjust' | 'ai' | 'crop';
  setActiveTool: (tool: 'adjust' | 'ai' | 'crop') => void;
  onReset: () => void;
  showPanel: boolean;
  setShowPanel: (val: boolean) => void;
}

export function CanvasViewport({
  mainRef,
  handlePointerDown,
  handlePointerMove,
  handlePointerUp,
  image,
  zoom,
  setZoom,
  setPan,
  isTheaterMode,
  setIsTheaterMode,
  historyIndex,
  filter,
  setShowOriginal,
  pan,
  isPanning,
  isSpacePressed,
  crop,
  setCrop,
  setCompletedCrop,
  aspect,
  imgRef,
  displayImage,
  displayFilter,
  canvasRef,
  maskCanvasRef,
  startDrawing,
  draw,
  stopDrawing,
  isProcessing,
  detectedPeople,
  handleSelectPerson,
  selectedPersonIndex,
  isComparing = false,
  setIsComparing,
  comparisonValue = 50,
  setComparisonValue,
  beforeEntry,
  activeTool,
  setActiveTool,
  onReset,
  showPanel,
  setShowPanel
}: CanvasViewportProps) {
  const beforeCanvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    if (isComparing && beforeEntry && beforeCanvasRef.current) {
      const canvas = beforeCanvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        canvas.width = beforeEntry.image.width;
        canvas.height = beforeEntry.image.height;
        ctx.filter = `brightness(${beforeEntry.filter.brightness}%) contrast(${beforeEntry.filter.contrast}%) saturate(${beforeEntry.filter.saturation}%)`;
        ctx.drawImage(beforeEntry.image, 0, 0);
      }
    }
  }, [isComparing, beforeEntry]);

  return (
    <main 
      ref={mainRef}
      className="flex-1 bg-black/5 relative flex items-center justify-center overflow-hidden p-4 md:p-8 order-1 md:order-2 backdrop-blur-sm"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
           style={{ 
             backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', 
             backgroundSize: '20px 20px' 
           }}>
      </div>

      {/* Floating Main Toolbox */}
      {image && !isTheaterMode && (
        <div className="absolute bottom-6 left-6 z-30 flex flex-col gap-3">
          <div className="flex flex-col gap-2 p-2 bg-white/60 backdrop-blur-2xl border border-white/40 rounded-2xl shadow-2xl shadow-black/10">
            {[
              { id: 'adjust', icon: Sliders, label: 'Adjust' },
              { id: 'crop', icon: CropIcon, label: 'Crop' },
              { id: 'ai', icon: Wand2, label: 'AI Magic' },
            ].map((tool) => (
              <motion.button
                key={tool.id}
                whileHover={{ scale: 1.05, x: 5 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveTool(tool.id as any)}
                className={cn(
                  "p-3 rounded-xl transition-all duration-200 flex items-center gap-3 group relative",
                  activeTool === tool.id 
                    ? "bg-gradient-to-br from-primary to-accent text-white shadow-lg shadow-primary/30" 
                    : "text-slate-500 hover:bg-white/50 hover:text-primary"
                )}
              >
                <tool.icon className="size-5" />
                <span className={cn(
                  "text-xs font-bold transition-all whitespace-nowrap overflow-hidden",
                  activeTool === tool.id ? "w-20 opacity-100" : "w-0 opacity-0 group-hover:w-20 group-hover:opacity-100"
                )}>
                  {tool.label}
                </span>
              </motion.button>
            ))}
            
            <div className="h-px bg-slate-300/30 mx-2 my-1" />
            
            <motion.button
              whileHover={{ scale: 1.05, x: 5 }}
              whileTap={{ scale: 0.95 }}
              onClick={onReset}
              className="p-3 text-slate-400 hover:bg-red-50 hover:text-red-500 rounded-xl transition-all duration-200 flex items-center gap-3 group"
            >
              <Eraser className="size-5" />
              <span className="text-xs font-bold w-0 opacity-0 group-hover:w-20 group-hover:opacity-100 transition-all whitespace-nowrap overflow-hidden">
                Reset
              </span>
            </motion.button>

            <div className="h-px bg-slate-300/30 mx-2 my-1" />

            <motion.button
              whileHover={{ scale: 1.05, x: 5 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowPanel(!showPanel)}
              className={cn(
                "p-3 rounded-xl transition-all duration-200 flex items-center gap-3 group",
                showPanel ? "text-primary bg-primary/10" : "text-slate-500 hover:bg-white/50 hover:text-primary"
              )}
            >
              <Sliders className="size-5" />
              <span className="text-xs font-bold w-0 opacity-0 group-hover:w-20 group-hover:opacity-100 transition-all whitespace-nowrap overflow-hidden">
                {showPanel ? 'Hide Panel' : 'Show Panel'}
              </span>
            </motion.button>
          </div>
        </div>
      )}

      {/* Zoom Controls */}
      {image && (
        <div className="absolute top-4 md:top-auto md:bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 px-2 py-1.5 bg-white/60 backdrop-blur-xl border border-white/40 rounded-2xl shadow-lg shadow-black/5">
          <button onClick={() => setZoom(z => Math.max(0.1, z - 0.25))} className="p-1.5 text-slate-500 hover:text-primary hover:bg-white/50 rounded-lg transition-colors" title="Zoom Out">
            <ZoomOut className="size-4" />
          </button>
          <button onClick={() => { setZoom(1); setPan({x: 0, y: 0}); }} className="px-3 text-xs font-mono text-slate-600 hover:text-primary transition-colors font-bold" title="Reset Zoom & Pan">
            {Math.round(zoom * 100)}%
          </button>
          <button onClick={() => setZoom(z => Math.min(5, z + 0.25))} className="p-1.5 text-slate-500 hover:text-primary hover:bg-white/50 rounded-lg transition-colors" title="Zoom In">
            <ZoomIn className="size-4" />
          </button>
          <div className="w-px h-4 bg-slate-300 mx-1"></div>
          <button onClick={() => setIsTheaterMode(prev => !prev)} className="p-1.5 text-slate-500 hover:text-primary hover:bg-white/50 rounded-lg transition-colors" title={isTheaterMode ? "Exit Theater Mode" : "Theater Mode"}>
            {isTheaterMode ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
          </button>
          {historyIndex > 0 && (
            <>
              <div className="w-px h-4 bg-slate-300 mx-1"></div>
              <button 
                onClick={() => setIsComparing?.(!isComparing)} 
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all",
                  isComparing ? "bg-primary text-white shadow-md" : "text-slate-500 hover:text-primary hover:bg-white/50"
                )}
                title="Split Screen Comparison"
              >
                <div className="relative size-4 flex items-center justify-center">
                  <div className="absolute inset-0 border border-current rounded-sm opacity-40"></div>
                  <div className="absolute inset-y-0 left-1/2 w-px bg-current"></div>
                </div>
                <span className="hidden lg:inline">Compare</span>
              </button>
            </>
          )}
        </div>
      )}

      {image && (historyIndex > 0 || filter.brightness !== 100 || filter.contrast !== 100 || filter.saturation !== 100) && (
        <motion.button
          className="absolute top-16 md:top-6 right-4 md:right-6 z-20 flex items-center gap-2 px-3 md:px-4 py-2 md:py-2.5 bg-white/60 backdrop-blur-xl border border-white/40 rounded-xl text-xs md:text-sm font-bold text-slate-700 shadow-lg hover:bg-white/80 transition-colors select-none hover:text-primary"
          onPointerDown={() => setShowOriginal(true)}
          onPointerUp={() => setShowOriginal(false)}
          onPointerLeave={() => setShowOriginal(false)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Eye className="size-4" />
          <span className="hidden sm:inline">Hold to Compare</span>
        </motion.button>
      )}
      
      {image ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="w-full h-full flex items-center justify-center"
        >
          <motion.div
            animate={{ x: pan.x, y: pan.y, scale: zoom }}
            transition={{ type: 'tween', duration: 0 }}
            style={{ 
              cursor: isPanning ? 'grabbing' : (isSpacePressed ? 'grab' : 'auto'),
              pointerEvents: isSpacePressed ? 'none' : 'auto'
            }}
            className="relative shadow-2xl shadow-black/20 border border-white/20 rounded-sm overflow-hidden max-w-full max-h-full flex items-center justify-center bg-white/5"
          >
            {activeTool === 'crop' ? (
            <ReactCrop
              crop={crop}
              onChange={(_, percentCrop) => setCrop(percentCrop)}
              onComplete={(c) => setCompletedCrop(c)}
              aspect={aspect}
              className="max-h-full"
            >
              <img
                ref={imgRef}
                alt="Crop me"
                src={displayImage?.src}
                style={{ 
                  filter: `brightness(${displayFilter.brightness}%) contrast(${displayFilter.contrast}%) saturate(${displayFilter.saturation}%)`,
                  maxHeight: '80vh',
                  maxWidth: '100%'
                }}
              />
            </ReactCrop>
          ) : (
            <div className="relative max-w-full max-h-full">
              {/* Before Layer */}
              {isComparing && beforeEntry && (
                <canvas 
                  ref={beforeCanvasRef} 
                  className="absolute inset-0 max-w-full max-h-full object-contain z-0" 
                />
              )}

              {/* After Layer */}
              <canvas 
                ref={canvasRef} 
                className={cn(
                  "max-w-full max-h-full object-contain relative z-10",
                  isComparing && "pointer-events-none"
                )} 
                style={isComparing ? {
                  clipPath: `inset(0 ${100 - comparisonValue}% 0 0)`
                } : undefined}
              />

              {/* Comparison Slider Handle */}
              {isComparing && (
                <div 
                  className="absolute inset-y-0 z-30 pointer-events-none"
                  style={{ left: `${comparisonValue}%` }}
                >
                  <div className="absolute inset-y-0 -left-px w-0.5 bg-white shadow-[0_0_10px_rgba(0,0,0,0.5)]"></div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-8 bg-white rounded-full shadow-xl flex items-center justify-center pointer-events-auto cursor-ew-resize border border-slate-200">
                    <div className="flex gap-0.5">
                      <div className="w-0.5 h-3 bg-slate-300 rounded-full"></div>
                      <div className="w-0.5 h-3 bg-slate-300 rounded-full"></div>
                    </div>
                  </div>
                  <input 
                    type="range"
                    min="0"
                    max="100"
                    value={comparisonValue}
                    onChange={(e) => setComparisonValue?.(Number(e.target.value))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize pointer-events-auto"
                    style={{ width: '100vw', left: '-50vw' }}
                  />
                  
                  {/* Labels */}
                  <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded border border-white/20">After</div>
                  <div className="absolute top-4 left-4 -translate-x-full bg-black/60 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded border border-white/20">Before</div>
                </div>
              )}

              {activeTool === 'ai' && !isComparing && (
                <canvas 
                  ref={maskCanvasRef} 
                  className="absolute inset-0 w-full h-full object-contain cursor-crosshair touch-none"
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                />
              )}

              {/* Detected People Overlays */}
              {activeTool === 'ai' && detectedPeople && detectedPeople.length > 0 && (
                <div className="absolute inset-0 w-full h-full pointer-events-none">
                  {detectedPeople.map((person, index) => {
                    const [ymin, xmin, ymax, xmax] = person.box_2d;
                    return (
                      <button
                        key={index}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectPerson?.(person.box_2d, index);
                        }}
                        className={cn(
                          "absolute border-2 transition-all cursor-pointer pointer-events-auto group",
                          selectedPersonIndex === index 
                            ? "border-secondary bg-secondary/30 ring-4 ring-secondary/20 scale-105 z-10" 
                            : "border-primary bg-primary/20 hover:bg-primary/40"
                        )}
                        style={{
                          top: `${(ymin / 1000) * 100}%`,
                          left: `${(xmin / 1000) * 100}%`,
                          width: `${((xmax - xmin) / 1000) * 100}%`,
                          height: `${((ymax - ymin) / 1000) * 100}%`,
                        }}
                      >
                        <div className={cn(
                          "absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-sm flex items-center gap-1.5",
                          selectedPersonIndex === index ? "bg-secondary text-white" : "bg-primary text-white"
                        )}>
                          <span className="text-[10px] font-bold uppercase tracking-wider">
                            {selectedPersonIndex === index ? 'Selected' : 'Select'}
                          </span>
                          <span className="text-[10px] opacity-80 font-mono">
                            {Math.round(person.confidence * 100)}%
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
              
              <AnimatePresence>
                {isProcessing && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-white/40 backdrop-blur-md rounded-sm"
                  >
                    <div className="relative flex items-center justify-center mb-6">
                      <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse"></div>
                      <Loader2 className="size-12 text-primary animate-spin relative z-10" />
                    </div>
                    <motion.div 
                      initial={{ y: 10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.2 }}
                      className="flex flex-col items-center gap-2"
                    >
                      <h3 className="text-lg font-bold text-slate-800 tracking-wide">Applying AI Magic</h3>
                      <p className="text-sm text-slate-600 animate-pulse">This might take a few seconds...</p>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
          </motion.div>
        </motion.div>
      ) : (
        <div className="text-slate-400 font-medium">No image loaded</div>
      )}
    </main>
  );
}
