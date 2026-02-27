import { describe, it, expect, vi, beforeEach } from 'vitest';
import { generateImageEdit } from './geminiService';

// Mock the GoogleGenAI class
const mockGenerateContent = vi.fn();
const mockModels = {
  generateContent: mockGenerateContent,
};

vi.mock('@google/genai', () => {
  return {
    GoogleGenAI: class {
      models = mockModels;
      constructor(options: any) {}
    },
  };
});

describe('geminiService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.GEMINI_API_KEY = 'test-key';
  });

  it('calls generateContent with correct parameters', async () => {
    mockGenerateContent.mockResolvedValue({
      candidates: [
        {
          content: {
            parts: [
              {
                inlineData: {
                  mimeType: 'image/jpeg',
                  data: 'base64data',
                },
              },
            ],
          },
        },
      ],
    });

    const result = await generateImageEdit('base64input', 'test prompt');

    expect(mockGenerateContent).toHaveBeenCalledWith({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: 'base64input',
            },
          },
          { text: 'test prompt' },
        ],
      },
    });

    expect(result.images).toEqual(['data:image/jpeg;base64,base64data']);
  });

  it('handles mask image correctly', async () => {
    mockGenerateContent.mockResolvedValue({
      candidates: [{ content: { parts: [] } }],
    });

    await generateImageEdit('base64input', 'test prompt', 'base64mask');

    expect(mockGenerateContent).toHaveBeenCalledWith(expect.objectContaining({
      contents: {
        parts: expect.arrayContaining([
          expect.objectContaining({
            inlineData: {
              mimeType: 'image/jpeg',
              data: 'base64mask',
            },
          }),
        ]),
      },
    }));
  });

  it('parses text response correctly', async () => {
    mockGenerateContent.mockResolvedValue({
      candidates: [
        {
          content: {
            parts: [
              { text: 'I cannot do that.' },
            ],
          },
        },
      ],
    });

    const result = await generateImageEdit('base64input', 'test prompt');

    expect(result.images).toEqual([]);
    expect(result.text).toBe('I cannot do that.');
  });
});
