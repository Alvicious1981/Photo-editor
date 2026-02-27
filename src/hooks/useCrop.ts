import React, { useState, useEffect } from 'react';
import { type Crop, type PixelCrop, centerCrop, makeAspectCrop } from 'react-image-crop';

function centerAspectCrop(
  mediaWidth: number,
  mediaHeight: number,
  aspect: number,
) {
  return centerCrop(
    makeAspectCrop(
      {
        unit: '%',
        width: 90,
      },
      aspect,
      mediaWidth,
      mediaHeight,
    ),
    mediaWidth,
    mediaHeight,
  )
}

interface UseCropProps {
  image: HTMLImageElement | null;
  imgRef: React.RefObject<HTMLImageElement | null>;
  pushToHistory: (image: HTMLImageElement, filter: { brightness: number; contrast: number; saturation: number }) => void;
  setActiveTool: (tool: 'adjust' | 'ai' | 'crop') => void;
  filter: { brightness: number; contrast: number; saturation: number };
  activeTool: 'adjust' | 'ai' | 'crop';
}

export function useCrop({
  image,
  imgRef,
  pushToHistory,
  setActiveTool,
  filter,
  activeTool
}: UseCropProps) {
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [aspect, setAspect] = useState<number | undefined>(undefined);

  // Initialize crop when entering crop mode
  useEffect(() => {
    if (activeTool === 'crop' && image) {
      const width = image.width;
      const height = image.height;
      // Default to 90% width center crop
      setCrop(centerAspectCrop(width, height, width / height));
      setAspect(undefined); // Reset aspect ratio when opening crop tool
    }
  }, [activeTool, image]);

  const handleAspectChange = (newAspect: number | undefined) => {
    setAspect(newAspect);
    if (image && newAspect) {
      const width = image.width;
      const height = image.height;
      setCrop(centerAspectCrop(width, height, newAspect));
    }
  };

  const handleCropComplete = () => {
    if (!completedCrop || !image || !imgRef.current) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scaleX = image.naturalWidth / imgRef.current.width;
    const scaleY = image.naturalHeight / imgRef.current.height;

    const pixelRatio = window.devicePixelRatio;

    canvas.width = completedCrop.width * scaleX * pixelRatio;
    canvas.height = completedCrop.height * scaleY * pixelRatio;

    ctx.scale(pixelRatio, pixelRatio);
    ctx.imageSmoothingQuality = 'high';

    const cropX = completedCrop.x * scaleX;
    const cropY = completedCrop.y * scaleY;

    const centerX = image.naturalWidth / 2;
    const centerY = image.naturalHeight / 2;

    ctx.save();

    // 5) Move the crop origin to the canvas origin (0,0)
    ctx.translate(-cropX, -cropY);
    
    // 4) Move the origin to the center of the original position
    ctx.translate(centerX, centerY);
    
    // 3) Rotate around the origin (if we had rotation)
    // ctx.rotate(rotateRads);
    
    // 2) Scale the image
    // ctx.scale(scale, scale);
    
    // 1) Move the center of the image to the origin (0,0)
    ctx.translate(-centerX, -centerY);

    // Apply current filters to the cropped image as well
    ctx.filter = `brightness(${filter.brightness}%) contrast(${filter.contrast}%) saturate(${filter.saturation}%)`;

    ctx.drawImage(
      image,
      0,
      0,
      image.naturalWidth,
      image.naturalHeight,
      0,
      0,
      image.naturalWidth,
      image.naturalHeight,
    );

    ctx.restore();

    // Convert to new image
    const base64Image = canvas.toDataURL('image/png');
    const newImage = new Image();
    newImage.src = base64Image;
    newImage.onload = () => {
      pushToHistory(newImage, { brightness: 100, contrast: 100, saturation: 100 });
      setActiveTool('adjust');
    };
  };

  return {
    crop,
    setCrop,
    completedCrop,
    setCompletedCrop,
    aspect,
    handleAspectChange,
    handleCropComplete
  };
}
