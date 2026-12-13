import { NextResponse } from 'next/server'
import { planStaging } from '@/lib/claude'
import { stageRoom } from '@/lib/gemini'
import { closestAspectRatio, sanitizeFilters } from '@/lib/options'
import { checkRateLimit, getClientIp } from '@/lib/rateLimit'

// Claude plus image generation can take a while.
export const maxDuration = 60

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const
type AllowedType = (typeof ALLOWED_TYPES)[number]
const MAX_IMAGE_BYTES = 4 * 1024 * 1024

export async function POST(req: Request) {
  try {
    const body = await req.json()

    // The browser sends the photo as a data URL: data:image/jpeg;base64,....
    const match = typeof body?.image === 'string' ? body.image.match(/^data:(image\/[a-z]+);base64,(.+)$/) : null
    if (!match || !ALLOWED_TYPES.includes(match[1] as AllowedType)) {
      return NextResponse.json({ error: 'Upload a JPG, PNG or WebP photo.' }, { status: 400 })
    }
    const mimeType = match[1] as AllowedType
    const imageBase64 = match[2]
    if ((imageBase64.length * 3) / 4 > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: 'That photo is too large. Try a smaller one.' }, { status: 400 })
    }

    const filters = sanitizeFilters(body.filters)
    if (!filters) {
      return NextResponse.json({ error: 'Pick at least a room and a style.' }, { status: 400 })
    }

    const width = Number(body.width)
    const height = Number(body.height)
    const aspectRatio = width > 0 && height > 0 ? closestAspectRatio(width, height) : '4:3'

    const limit = checkRateLimit(getClientIp(req.headers))
    if (!limit.ok) {
      return NextResponse.json(
        { error: `Demo limit reached. Try again in about ${limit.retryAfterMin} minutes.` },
        { status: 429 },
      )
    }

    const plan = await planStaging(imageBase64, mimeType, filters)
    const resultUrl = await stageRoom(imageBase64, mimeType, plan.editPrompt, aspectRatio)

    return NextResponse.json({ resultUrl, plan: { roomSummary: plan.roomSummary, keepAsIs: plan.keepAsIs, furniture: plan.furniture } })
  } catch (error) {
    console.error('Staging failed:', error)
    const message = error instanceof Error ? error.message : 'Something went wrong'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
