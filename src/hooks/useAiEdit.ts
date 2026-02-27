import React, { useState } from 'react';
import { generateImageEdit, detectPeople } from '../services/geminiService';
import { getDownscaledBase64, getClosestAspectRatio } from '../lib/utils';

interface UseAiEditProps {
  image: HTMLImageElement | null;
  activeTool: 'adjust' | 'ai' | 'crop';
  filter: { brightness: number; contrast: number; saturation: number };
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  hasMask: boolean;
  maskCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  pushToHistory: (image: HTMLImageElement, filter: { brightness: number; contrast: number; saturation: number }) => void;
  clearMask: () => void;
  checkMask: () => void;
}

export function useAiEdit({
  image,
  activeTool,
  filter,
  canvasRef,
  hasMask,
  maskCanvasRef,
  pushToHistory,
  clearMask,
  checkMask
}: UseAiEditProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [aiSubTool, setAiSubTool] = useState<'menu' | 'style' | 'clothing_single' | 'clothing_all' | 'background' | 'add_element' | 'weather' | 'remove_element' | 'enhance' | 'custom' | 'detect_people' | 'time_travel' | 'zombie' | 'zero_gravity' | 'toy_world' | 'giant' | 'cyber_augment' | 'ghibli' | 'alien'>('menu');
  const [detectedPeople, setDetectedPeople] = useState<{ box_2d: number[]; confidence: number }[]>([]);
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.5);
  const [selectedPersonIndex, setSelectedPersonIndex] = useState<number | null>(null);
  
  const [aiInputs, setAiInputs] = useState({
    style: 'Cyberpunk',
    era: 'the 1980s (Neon & Synthwave)',
    toyStyle: 'LEGO',
    personDesc: '',
    newClothing: '',
    newBackground: '',
    elementToAdd: '',
    weather: 'Sunny',
    elementToRemove: '',
  });

  const handleDetectPeople = async (background: boolean = false) => {
    if (!image) return;
    
    if (background) {
      setIsDetecting(true);
    } else {
      setIsProcessing(true);
    }
    
    setDetectedPeople([]);
    
    try {
      // Use image directly if available, otherwise fallback to canvas
      const source = image;
      const base64Image = getDownscaledBase64(source, 1536);
      const people = await detectPeople(base64Image);
      setDetectedPeople(people);
      setSelectedPersonIndex(null);
      if (people.length === 0 && !background) {
        alert("No people detected in the image.");
      }
    } catch (error: any) {
      console.error("Failed to detect people:", error);
      if (!background) {
        if (error?.message?.includes("429") || error?.message?.includes("quota") || error?.message?.includes("RESOURCE_EXHAUSTED")) {
          alert("API Quota Exceeded: You have exceeded your Gemini API quota. Please check your plan and billing details at https://aistudio.google.com/app/billing");
        } else {
          alert("Failed to detect people.");
        }
      }
    } finally {
      if (background) {
        setIsDetecting(false);
      } else {
        setIsProcessing(false);
      }
    }
  };

  const handleSelectPerson = (box: number[], index: number) => {
    if (!maskCanvasRef.current || !image) return;
    
    setSelectedPersonIndex(index);
    const canvas = maskCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear existing mask
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw new mask based on box
    // box is [ymin, xmin, ymax, xmax] normalized to 1000
    const [ymin, xmin, ymax, xmax] = box;
    
    const x = (xmin / 1000) * canvas.width;
    const y = (ymin / 1000) * canvas.height;
    const w = ((xmax - xmin) / 1000) * canvas.width;
    const h = ((ymax - ymin) / 1000) * canvas.height;
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'; // Semi-transparent white for visual feedback
    // Actually, for the mask logic in handleAiEdit, we need white on black.
    // But the mask canvas is displayed to the user.
    // The user draws with white usually? Let's check useMaskDrawing.
    // useMaskDrawing uses `ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'` for display?
    // Wait, let's check useMaskDrawing.
    
    // For now, let's draw a filled rectangle.
    // The mask logic in handleAiEdit takes the mask canvas and converts non-transparent pixels to white on black.
    // So drawing any color with alpha > 0 works.
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.fillRect(x, y, w, h);
    
    checkMask();

    // Switch to a tool that makes sense, e.g., clothing_single or custom
    setAiSubTool('clothing_single');
    setDetectedPeople([]); // Clear boxes after selection
  };

  const handleAiEdit = async () => {
    let finalPrompt = prompt;

    if (aiSubTool === 'style') {
      finalPrompt = `Change the visual style of this image to ${aiInputs.style}.`;
    } else if (aiSubTool === 'clothing_single') {
      if (!aiInputs.personDesc || !aiInputs.newClothing) return;
      finalPrompt = `Change the clothing of the ${aiInputs.personDesc} to ${aiInputs.newClothing}. Keep the rest of the image exactly the same.`;
    } else if (aiSubTool === 'clothing_all') {
      if (!aiInputs.newClothing) return;
      finalPrompt = `Change the clothing of all people in the image to ${aiInputs.newClothing}. Keep the rest of the image exactly the same.`;
    } else if (aiSubTool === 'background') {
      if (!aiInputs.newBackground) return;
      finalPrompt = `Change the background of the image to ${aiInputs.newBackground}. Keep the main subjects exactly the same.`;
    } else if (aiSubTool === 'add_element') {
      if (!aiInputs.elementToAdd) return;
      finalPrompt = `Add ${aiInputs.elementToAdd} to the image seamlessly.`;
    } else if (aiSubTool === 'weather') {
      finalPrompt = `Change the weather and lighting in this image to ${aiInputs.weather}.`;
    } else if (aiSubTool === 'remove_element') {
      if (!aiInputs.elementToRemove) return;
      finalPrompt = `Remove the ${aiInputs.elementToRemove} from the image and fill in the background seamlessly.`;
    } else if (aiSubTool === 'enhance') {
      finalPrompt = `Enhance the quality, sharpness, and lighting of this image. Make it look professional and high-resolution.`;
    } else if (aiSubTool === 'time_travel') {
      finalPrompt = `Transform this image to look like it was taken in ${aiInputs.era}. Change clothing, architecture, and overall atmosphere to match the era.`;
    } else if (aiSubTool === 'zombie') {
      finalPrompt = `Transform the people in this image into realistic zombies and change the environment into a post-apocalyptic, ruined world.`;
    } else if (aiSubTool === 'zero_gravity') {
      finalPrompt = `Re-imagine this scene in zero gravity. People and objects should be floating realistically as if in space.`;
    } else if (aiSubTool === 'toy_world') {
      finalPrompt = `Transform everything in this image into ${aiInputs.toyStyle === 'LEGO' ? 'LEGO pieces' : aiInputs.toyStyle === 'Clay' ? 'clay/plastiline figures' : 'action figures'}. Maintain the original composition.`;
    } else if (aiSubTool === 'giant') {
      finalPrompt = `Make the subject in the masked area appear as a giant (Kaiju style) compared to the rest of the environment.`;
    } else if (aiSubTool === 'cyber_augment') {
      finalPrompt = `Add high-tech cybernetic augmentations to the people in the image, such as glowing circuits, mechanical limbs, and laser eyes.`;
    } else if (aiSubTool === 'ghibli') {
      finalPrompt = `Transform this entire image into the beautiful, hand-painted artistic style of Studio Ghibli anime.`;
    } else if (aiSubTool === 'alien') {
      finalPrompt = `Add an alien invasion theme to this image. Include UFOs in the sky and strange extraterrestrial creatures in the background.`;
    }

    if (!finalPrompt || !image) return;
    setIsProcessing(true);

    try {
      let base64Image = '';
      let base64Mask = '';
      
      // Adaptive Scaling: Choose resolution based on tool complexity
      const maxDim = aiSubTool === 'enhance' ? 2048 : 
                     (aiSubTool === 'style' || aiSubTool === 'ghibli' || aiSubTool === 'time_travel') ? 1536 : 
                     1024;

      if (activeTool === 'crop') {
         const tempCanvas = document.createElement('canvas');
         tempCanvas.width = image.width;
         tempCanvas.height = image.height;
         const ctx = tempCanvas.getContext('2d');
         if (ctx) {
            ctx.filter = `brightness(${filter.brightness}%) contrast(${filter.contrast}%) saturate(${filter.saturation}%)`;
            ctx.drawImage(image, 0, 0);
            base64Image = getDownscaledBase64(tempCanvas, maxDim);
         }
      } else if (canvasRef.current) {
         base64Image = getDownscaledBase64(canvasRef.current, maxDim);
      }

      if (hasMask && maskCanvasRef.current) {
        const tempMaskCanvas = document.createElement('canvas');
        tempMaskCanvas.width = maskCanvasRef.current.width;
        tempMaskCanvas.height = maskCanvasRef.current.height;
        const ctx = tempMaskCanvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = 'black';
          ctx.fillRect(0, 0, tempMaskCanvas.width, tempMaskCanvas.height);
          
          const maskCtx = maskCanvasRef.current.getContext('2d');
          if (maskCtx) {
            const imageData = maskCtx.getImageData(0, 0, maskCanvasRef.current.width, maskCanvasRef.current.height);
            const newImageData = ctx.createImageData(tempMaskCanvas.width, tempMaskCanvas.height);
            
            for (let i = 0; i < imageData.data.length; i += 4) {
              if (imageData.data[i + 3] > 0) {
                newImageData.data[i] = 255;
                newImageData.data[i+1] = 255;
                newImageData.data[i+2] = 255;
                newImageData.data[i+3] = 255;
              } else {
                newImageData.data[i] = 0;
                newImageData.data[i+1] = 0;
                newImageData.data[i+2] = 0;
                newImageData.data[i+3] = 255;
              }
            }
            ctx.putImageData(newImageData, 0, 0);
            base64Mask = getDownscaledBase64(tempMaskCanvas, maxDim);
          }
        }
      }

      if (!base64Image) return;

      const aspectRatio = getClosestAspectRatio(
        activeTool === 'crop' ? image.width : (canvasRef.current?.width || image.width),
        activeTool === 'crop' ? image.height : (canvasRef.current?.height || image.height)
      );

      const useGrounding = aiSubTool === 'time_travel';

      const result = await generateImageEdit(base64Image, finalPrompt, base64Mask, aspectRatio, useGrounding);

      if (result.images.length > 0) {
        const newImage = new Image();
        newImage.src = result.images[0];
        newImage.onload = () => {
          pushToHistory(newImage, { brightness: 100, contrast: 100, saturation: 100 });
          clearMask();
        };
        newImage.onerror = () => {
          alert("Error: Failed to load the generated image.");
        };
      } else if (result.text) {
        alert("AI Response: " + result.text);
      } else {
        alert("No image was generated. Please try a different prompt.");
      }
      
    } catch (error: any) {
      console.error("AI Edit failed:", error);
      if (error?.message?.includes("429") || error?.message?.includes("quota") || error?.message?.includes("RESOURCE_EXHAUSTED")) {
        alert("API Quota Exceeded: You have exceeded your Gemini API quota. Please check your plan and billing details at https://aistudio.google.com/app/billing");
      } else {
        alert("AI Edit failed. Check console for details.");
      }
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    isProcessing,
    prompt,
    setPrompt,
    aiSubTool,
    setAiSubTool,
    aiInputs,
    setAiInputs,
    handleAiEdit,
    detectedPeople: detectedPeople.filter(p => p.confidence >= confidenceThreshold),
    handleDetectPeople,
    handleSelectPerson,
    isDetecting,
    confidenceThreshold,
    setConfidenceThreshold,
    selectedPersonIndex
  };
}
