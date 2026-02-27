import { Sparkles, Undo, Redo, Download, Share2, History, ChevronDown } from 'lucide-react';
import { cn } from '../lib/utils';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HistoryEntry } from '../hooks/useEditorHistory';

interface HeaderProps {
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  onExport?: () => void;
  history?: HistoryEntry[];
  historyIndex?: number;
  jumpToHistory?: (index: number) => void;
}

export function Header({ 
  canUndo = false, 
  canRedo = false, 
  onUndo, 
  onRedo, 
  onExport,
  history = [],
  historyIndex = -1,
  jumpToHistory
}: HeaderProps) {
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const historyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (historyRef.current && !historyRef.current.contains(event.target as Node)) {
        setIsHistoryOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="flex items-center justify-between border-b border-white/20 bg-white/10 backdrop-blur-md px-6 py-3 shrink-0 z-30 relative shadow-sm">
      <div className="flex items-center gap-4 text-slate-800">
        <div className="size-8 flex items-center justify-center bg-gradient-to-br from-primary to-accent rounded-lg text-white shadow-lg shadow-primary/20">
          <Sparkles className="size-5" />
        </div>
        <h2 className="text-slate-800 text-lg font-bold leading-tight tracking-tight hidden sm:block">Gemini Photo Editor</h2>
      </div>

      <div className="flex items-center gap-2 bg-white/30 rounded-lg p-1 border border-white/40 shadow-inner relative" ref={historyRef}>
        <button 
          onClick={onUndo}
          disabled={!canUndo}
          className={cn("p-2 rounded transition-colors", canUndo ? "text-slate-600 hover:bg-white/50 hover:text-primary" : "text-slate-400/50 cursor-not-allowed")} 
          title="Undo"
        >
          <Undo className="size-4" />
        </button>
        <button 
          onClick={onRedo}
          disabled={!canRedo}
          className={cn("p-2 rounded transition-colors", canRedo ? "text-slate-600 hover:bg-white/50 hover:text-primary" : "text-slate-400/50 cursor-not-allowed")} 
          title="Redo"
        >
          <Redo className="size-4" />
        </button>
        
        {history.length > 0 && (
          <>
            <div className="w-px h-4 bg-slate-300/50 mx-1"></div>
            <button 
              onClick={() => setIsHistoryOpen(!isHistoryOpen)}
              className={cn(
                "flex items-center gap-1 px-2 py-1.5 rounded transition-colors text-xs font-medium",
                isHistoryOpen ? "bg-white/50 text-primary shadow-sm" : "text-slate-600 hover:bg-white/50 hover:text-primary"
              )}
            >
              <History className="size-3.5" />
              <span className="hidden md:inline">History</span>
              <ChevronDown className={cn("size-3 transition-transform", isHistoryOpen && "rotate-180")} />
            </button>
          </>
        )}

        <AnimatePresence>
          {isHistoryOpen && history.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.2 }}
              className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-64 glass-panel rounded-xl overflow-hidden z-50"
            >
              <div className="p-3 border-b border-white/20 bg-white/20">
                <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider">Edit History</h3>
              </div>
              <div className="max-h-64 overflow-y-auto custom-scrollbar p-2 flex flex-col gap-1">
                {history.map((entry, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      jumpToHistory?.(idx);
                      setIsHistoryOpen(false);
                    }}
                    className={cn(
                      "flex items-center gap-3 p-2 rounded-lg transition-colors text-left w-full group",
                      idx === historyIndex 
                        ? "bg-primary/10 border border-primary/30" 
                        : "hover:bg-white/30 border border-transparent"
                    )}
                  >
                    <div className="size-10 rounded overflow-hidden bg-slate-200 shrink-0 border border-white/40 relative shadow-sm">
                      <img 
                        src={entry.image.src} 
                        alt={`State ${idx}`} 
                        className="w-full h-full object-cover"
                        style={{ 
                          filter: `brightness(${entry.filter.brightness}%) contrast(${entry.filter.contrast}%) saturate(${entry.filter.saturation}%)` 
                        }}
                      />
                      {idx === historyIndex && (
                        <div className="absolute inset-0 border-2 border-primary rounded"></div>
                      )}
                    </div>
                    <div className="flex flex-col flex-1 overflow-hidden">
                      <span className={cn(
                        "text-sm font-medium truncate",
                        idx === historyIndex ? "text-primary" : "text-slate-700 group-hover:text-slate-900"
                      )}>
                        {idx === 0 ? 'Original Image' : `Edit Step ${idx}`}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {idx === historyIndex ? 'Current State' : 'Click to restore'}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-3">
        <button className="hidden sm:flex items-center justify-center gap-2 rounded-lg h-9 px-4 glass-button text-slate-700 text-sm font-medium">
          <Share2 className="size-4" />
          <span>Share</span>
        </button>
        <button 
          onClick={onExport}
          className="flex items-center justify-center gap-2 rounded-lg h-9 px-4 bg-gradient-to-r from-primary to-accent hover:from-indigo-600 hover:to-violet-600 text-white text-sm font-bold shadow-lg shadow-primary/20 transition-all"
        >
          <Download className="size-4" />
          <span className="hidden sm:inline">Export</span>
        </button>
      </div>
    </header>
  );
}
