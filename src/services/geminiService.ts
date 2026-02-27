import { GoogleGenAI, Type, ThinkingLevel, GenerateContentResponse } from "@google/genai";

async function withRetry<T>(fn: () => Promise<T>, maxRetries: number = 3): Promise<T> {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      const isHardQuota = error.message?.includes("exceeded your current quota");
      const isRetryable = !isHardQuota && (error.message?.includes("429") || error.message?.includes("500") || error.message?.includes("503") || error.message?.includes("deadline"));
      if (!isRetryable || i === maxRetries - 1) break;
      const delay = Math.pow(2, i) * 1000 + Math.random() * 1000;
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  throw lastError;
}

export async function generateImageEdit(
  base64Image: string,
  prompt: string,
  base64Mask?: string,
  aspectRatio: "1:1" | "3:4" | "4:3" | "9:16" | "16:9" = "1:1",
  useGrounding: boolean = false
): Promise<{ images: string[], text?: string }> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const parts: any[] = [
    {
      inlineData: {
        mimeType: "image/jpeg",
        data: base64Image
      }
    }
  ];

  if (base64Mask) {
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: base64Mask
      }
    });
  }

  parts.push({ text: prompt });

  const model = "gemini-2.5-flash-image";
  
  const response = await withRetry(() => ai.models.generateContent({
    model: model,
    contents: { parts },
    config: {
      systemInstruction: "You are an expert photo editor. Your task is to modify the provided image based on the user's prompt. If a mask is provided, ONLY modify the areas highlighted in white (or non-black) in the mask, preserving the rest of the image exactly. Ensure the edits are seamless, realistic, and respect the original lighting and perspective.",
      imageConfig: {
        aspectRatio: aspectRatio
      },
      tools: useGrounding ? [{ googleSearch: {} }] : undefined
    }
  }));

  const responseParts = response.candidates?.[0]?.content?.parts;
  const result: { images: string[], text?: string } = { images: [] };

  if (responseParts) {
    for (const part of responseParts) {
      if (part.inlineData) {
        const mimeType = part.inlineData.mimeType || 'image/jpeg';
        result.images.push(`data:${mimeType};base64,${part.inlineData.data}`);
      } else if (part.text) {
        result.text = (result.text || '') + part.text;
      }
    }
  }
  
  return result;
}

export async function detectPeople(base64Image: string): Promise<{ box_2d: number[] }[]> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const model = "gemini-3-flash-preview";

  const prompt = "Detect every single person in this image, including those in the background, partially obscured, or small. For each person, provide a precise bounding box as [ymin, xmin, ymax, xmax] normalized to 0-1000 and a confidence score between 0 and 1. Ensure the boxes tightly fit the visible parts of each person.";

  try {
    const response = await withRetry(() => ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image
            }
          },
          { text: prompt }
        ]
      },
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            people: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  box_2d: {
                    type: Type.ARRAY,
                    items: { type: Type.INTEGER },
                    description: "Bounding box [ymin, xmin, ymax, xmax]"
                  },
                  confidence: {
                    type: Type.NUMBER,
                    description: "Confidence score between 0 and 1"
                  }
                },
                required: ["box_2d", "confidence"]
              }
            }
          },
          required: ["people"]
        }
      }
    }));

    const text = response.text;
    if (!text) return [];

    const data = JSON.parse(text);
    if (data.people && Array.isArray(data.people)) {
      return data.people;
    }
    return [];
  } catch (error) {
    console.error("Failed to detect people:", error);
    return [];
  }
}
