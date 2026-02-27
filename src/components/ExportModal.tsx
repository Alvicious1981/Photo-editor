import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Download } from 'lucide-react';

export interface ExportOptions {
  filename: string;
  format: 'image/png' | 'image/jpeg' | 'image/webp';
  quality: number;
  scale: number;
}

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExport: (options: ExportOptions) => void;
  imageWidth?: number;
  imageHeight?: number;
}

export function ExportModal({ isOpen, onClose, onExport, imageWidth = 0, imageHeight = 0 }: ExportModalProps) {
  const [filename, setFilename] = useState('gemini-edit');
  const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/jpeg');
  const [quality, setQuality] = useState(90);
  const [scale, setScale] = useState(1);

  const handleFilenameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Sanitize filename: remove OS-reserved characters and path traversal sequences
    const sanitized = e.target.value.replace(/[<>:"/\\|?*]/g, '').replace(/^\.+/, '');
    setFilename(sanitized);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-md glass-panel rounded-2xl shadow-2xl overflow-hidden bg-white/60 backdrop-blur-xl border border-white/40"
          >
            <div className="flex items-center justify-between p-5 border-b border-white/20">
              <h3 className="text-lg font-bold text-slate-800">Export Image</h3>
              <button onClick={onClose} className="p-1.5 text-slate-500 hover:text-slate-800 transition-colors rounded-lg hover:bg-white/50">
                <X className="size-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-slate-500">Filename</label>
                <div className="flex items-center bg-white/40 border border-white/40 rounded-xl overflow-hidden focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/20 transition-all shadow-sm">
                  <input 
                    type="text" 
                    value={filename}
                    onChange={(e) => setFilename(e.target.value)}
                    className="flex-1 bg-transparent p-3 text-sm text-slate-800 focus:outline-none placeholder:text-slate-400"
                  />
                  <span className="px-4 text-sm text-slate-500 border-l border-white/30 bg-white/20 h-full flex items-center font-medium">
                    .{format.split('/')[1].replace('jpeg', 'jpg')}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-slate-500">Format</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['image/jpeg', 'image/png', 'image/webp'] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setFormat(f)}
                      className={`py-2.5 text-sm font-medium rounded-xl border transition-all shadow-sm ${
                        format === f 
                          ? 'bg-gradient-to-br from-primary to-accent text-white border-transparent shadow-md shadow-primary/20' 
                          : 'bg-white/40 text-slate-600 border-white/40 hover:bg-white/60 hover:text-primary'
                      }`}
                    >
                      {f.split('/')[1].toUpperCase().replace('JPEG', 'JPG')}
                    </button>
                  ))}
                </div>
              </div>

              {format !== 'image/png' && (
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <label className="text-xs font-bold uppercase text-slate-500">Quality</label>
                    <span className="text-slate-600 font-mono font-medium">{quality}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="10" 
                    max="100" 
                    step="5"
                    value={quality} 
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="w-full h-1.5 bg-white/50 rounded-lg appearance-none cursor-pointer accent-primary hover:accent-indigo-500 transition-colors"
                  />
                </div>
              )}

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold uppercase text-slate-500">Scale</label>
                  {imageWidth > 0 && imageHeight > 0 && (
                    <span className="text-xs font-mono text-slate-500 font-medium bg-white/30 px-2 py-0.5 rounded">
                      {Math.round(imageWidth * scale)} × {Math.round(imageHeight * scale)}px
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[0.5, 1, 2, 4].map((s) => (
                    <button
                      key={s}
                      onClick={() => setScale(s)}
                      className={`py-2 text-sm font-medium rounded-xl border transition-all shadow-sm ${
                        scale === s 
                          ? 'bg-gradient-to-br from-primary to-accent text-white border-transparent shadow-md shadow-primary/20' 
                          : 'bg-white/40 text-slate-600 border-white/40 hover:bg-white/60 hover:text-primary'
                      }`}
                    >
                      {s}x
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-white/20 flex justify-end gap-3 bg-white/30">
              <button 
                onClick={onClose}
                className="px-5 py-2.5 text-sm font-bold text-slate-500 hover:text-slate-800 hover:bg-white/50 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  onExport({ filename, format, quality, scale });
                  onClose();
                }}
                className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-primary to-accent hover:from-indigo-600 hover:to-violet-600 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5"
              >
                <Download className="size-4" />
                Export
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
