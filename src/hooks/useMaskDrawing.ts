import React, { useState, useRef, useEffect, useCallback } from 'react';

export function useMaskDrawing(activeTool: string, image: HTMLImageElement | null) {
  const maskCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushSize, setBrushSize] = useState(40);
  const [hasMask, setHasMask] = useState(false);

  useEffect(() => {
    if (image && maskCanvasRef.current && activeTool === 'ai') {
      const maskCanvas = maskCanvasRef.current;
      if (maskCanvas.width !== image.width || maskCanvas.height !== image.height) {
        maskCanvas.width = image.width;
        maskCanvas.height = image.height;
        const ctx = maskCanvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = 'rgba(0,0,0,0)';
          ctx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);
        }
      }
    }
  }, [image, activeTool]);

  const draw = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || activeTool !== 'ai' || !maskCanvasRef.current) return;

    const maskCanvas = maskCanvasRef.current;
    const ctx = maskCanvas.getContext('2d');
    if (!ctx) return;

    const rect = maskCanvas.getBoundingClientRect();
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    const scaleX = maskCanvas.width / rect.width;
    const scaleY = maskCanvas.height / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    ctx.lineWidth = brushSize * Math.max(scaleX, scaleY);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  }, [isDrawing, activeTool, brushSize]);

  const startDrawing = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (activeTool !== 'ai') return;
    setIsDrawing(true);
    draw(e);
  }, [activeTool, draw]);

  const checkMask = useCallback(() => {
    const maskCanvas = maskCanvasRef.current;
    if (maskCanvas) {
      const ctx = maskCanvas.getContext('2d');
      const imageData = ctx?.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
      if (imageData) {
        const hasPixels = imageData.data.some((val, i) => i % 4 === 3 && val > 0);
        setHasMask(hasPixels);
      }
    }
  }, []);

  const stopDrawing = useCallback(() => {
    setIsDrawing(false);
    const maskCanvas = maskCanvasRef.current;
    if (maskCanvas) {
      const ctx = maskCanvas.getContext('2d');
      if (ctx) {
        ctx.beginPath();
      }
      checkMask();
    }
  }, [checkMask]);

  const clearMask = useCallback(() => {
    const maskCanvas = maskCanvasRef.current;
    if (maskCanvas) {
      const ctx = maskCanvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
        setHasMask(false);
      }
    }
  }, []);

  return {
    maskCanvasRef,
    isDrawing,
    brushSize,
    setBrushSize,
    hasMask,
    startDrawing,
    stopDrawing,
    draw,
    clearMask,
    checkMask
  };
}
