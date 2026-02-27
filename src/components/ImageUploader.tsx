import { Upload, Image as ImageIcon } from 'lucide-react';
import React, { useCallback, useState } from 'react';
import { cn } from '../lib/utils';

interface ImageUploaderProps {
  onImageSelect: (file: File) => void;
}

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function ImageUploader({ onImageSelect }: ImageUploaderProps) {
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const validateAndSelect = (file: File) => {
    setError(null);
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Invalid file type. Please upload a JPG, PNG, or WEBP image.');
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError('File is too large. Maximum size is 20MB.');
      return;
    }
    onImageSelect(file);
  };

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        validateAndSelect(e.dataTransfer.files[0]);
      }
    },
    [onImageSelect]
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
        validateAndSelect(e.target.files[0]);
      }
    },
    [onImageSelect]
  );

  return (
    <div className="flex flex-col items-center justify-center h-full w-full p-8">
      <div
        className={cn(
          "group relative flex flex-col items-center justify-center gap-6 rounded-3xl border-2 border-dashed px-6 py-16 md:py-24 transition-all duration-300 w-full max-w-2xl cursor-pointer backdrop-blur-md shadow-xl",
          isDragging ? "border-primary bg-white/60 scale-105" : error ? "border-red-500/50 bg-red-500/10 hover:border-red-500" : "border-white/40 bg-white/30 hover:border-primary/50 hover:bg-white/40"
        )}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl pointer-events-none"></div>
        
        <div className={cn(
          "flex size-24 items-center justify-center rounded-full shadow-lg group-hover:scale-110 transition-transform duration-300 border backdrop-blur-sm",
          isDragging ? "bg-primary/20 border-primary/50 scale-110" : error ? "bg-red-500/10 border-red-500/20" : "bg-white/50 border-white/60"
        )}>
          <Upload className={cn("size-10", isDragging ? "text-primary animate-bounce" : error ? "text-red-400" : "text-primary")} />
        </div>
        
        <div className="flex flex-col items-center gap-2 text-center z-10 pointer-events-none">
          <h3 className="text-3xl font-bold text-slate-800 tracking-tight">
            {isDragging ? "Drop image here!" : "Drag & Drop to Upload"}
          </h3>
          <p className="text-slate-600 font-medium">
            Or <span className="text-primary font-bold underline decoration-2 underline-offset-4 pointer-events-auto hover:text-indigo-600 transition-colors">browse files</span> on your computer
          </p>
          <p className="text-xs text-slate-500 mt-2 font-mono bg-white/40 px-3 py-1 rounded-full border border-white/30">
            Supports JPG, PNG, WEBP • Max 20MB
          </p>
          {error && (
            <p className="text-sm text-red-600 mt-2 font-medium bg-red-100/80 px-4 py-2 rounded-lg border border-red-200">
              {error}
            </p>
          )}
        </div>

        <label className="mt-6 flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-bold hover:shadow-lg hover:shadow-primary/30 hover:-translate-y-0.5 transition-all cursor-pointer z-10">
          <ImageIcon className="size-5" />
          Select Photo
          <input
            type="file"
            className="hidden"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
          />
        </label>
      </div>
    </div>
  );
}
