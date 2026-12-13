import { GoogleGenAI } from '@google/genai'

// Step 2 of the pipeline: Nano Banana edits the original photo.
// It is an image editing model, so it keeps the room's walls, windows and
// perspective instead of redrawing the whole scene.

let ai: GoogleGenAI | null = null
function client() {
  if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY is not set.')
  return (ai ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }))
}
const MODEL = process.env.GEMINI_IMAGE_MODEL || 'gemini-nano-banana-2.1'

export async function stageRoom(
  imageBase64: string,
  mimeType: string,
  editPrompt: string,
  aspectRatio: string,
): Promise<string> {
  const response = await client().models.generateContent({
    model: MODEL,
    contents: [
      {
        role: 'user',
        parts: [
          { inlineData: { mimeType, data: imageBase64 } },
          { text: editPrompt },
        ],
      },
    ],
    config: {
      responseModalities: ['IMAGE'],
      imageConfig: { aspectRatio },
    },
  })

  const parts = response.candidates?.[0]?.content?.parts ?? []
  const image = parts.find((p) => p.inlineData?.data)
  if (!image?.inlineData?.data) {
    const reason = response.candidates?.[0]?.finishReason
    throw new Error(
      reason ? `The image model returned no image (${reason}). Try a different photo or filters.` : 'The image model returned no image.',
    )
  }

  return `data:${image.inlineData.mimeType || 'image/png'};base64,${image.inlineData.data}`
}
