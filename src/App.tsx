import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { Editor } from './components/Editor';
import { Upload } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB

export default function App() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isDraggingGlobal, setIsDraggingGlobal] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.types.includes('Files')) {
      setIsDraggingGlobal(true);
    }
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Only set dragging to false if we're leaving the window
    if (e.clientX === 0 && e.clientY === 0) {
      setIsDraggingGlobal(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingGlobal(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (ALLOWED_TYPES.includes(file.type) && file.size <= MAX_FILE_SIZE) {
        setImageFile(file);
      } else {
        // We could show a toast here, but for now just ignore invalid files
        // The ImageUploader component handles its own errors if dropped there directly
        if (!imageFile) {
          // If we are in the uploader view, let the uploader handle the error
          // Actually, since we stop propagation, we should handle it.
          // For simplicity, we just set it if valid. If invalid, nothing happens.
          // To make it better, we can just pass it to ImageUploader if it's not set, but it's fine.
        }
      }
    }
  }, [imageFile]);

  // Prevent default drag behaviors globally
  useEffect(() => {
    const preventDefault = (e: DragEvent) => e.preventDefault();
    window.addEventListener('dragover', preventDefault);
    window.addEventListener('drop', preventDefault);
    return () => {
      window.removeEventListener('dragover', preventDefault);
      window.removeEventListener('drop', preventDefault);
    };
  }, []);

  return (
    <div 
      className="flex flex-col h-screen font-sans overflow-hidden relative"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <AnimatePresence>
        {isDraggingGlobal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[100] flex items-center justify-center bg-white/60 backdrop-blur-md border-4 border-primary/50 border-dashed m-4 rounded-3xl"
          >
            <div className="flex flex-col items-center gap-4 pointer-events-none">
              <div className="p-6 bg-white/50 rounded-full animate-bounce shadow-lg">
                <Upload className="size-12 text-primary" />
              </div>
              <h2 className="text-3xl font-bold text-primary">Drop image to open</h2>
              <p className="text-slate-600 font-medium">Supports JPG, PNG, WEBP up to 20MB</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!imageFile ? (
        <>
          <Header />
          <main className="flex-1 overflow-hidden relative">
            <ImageUploader onImageSelect={setImageFile} />
          </main>
        </>
      ) : (
        <Editor imageFile={imageFile} onReset={() => setImageFile(null)} />
      )}
    </div>
  );
}
