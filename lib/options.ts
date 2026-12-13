// Every filter the user can pick. Shared by the UI and the API,
// so the server only ever accepts values from these lists.

export type SingleFilterKey =
  | 'room'
  | 'style'
  | 'mood'
  | 'palette'
  | 'budget'
  | 'density'
  | 'lighting'
  | 'plants'

export type MultiFilterKey = 'materials' | 'extras'

export type Filters = Record<SingleFilterKey, string> &
  Record<MultiFilterKey, string[]> & { note: string }

type SingleGroup = {
  key: SingleFilterKey
  label: string
  options: string[]
  required?: boolean
}

type MultiGroup = {
  key: MultiFilterKey
  label: string
  options: string[]
  max: number
}

export const SINGLE_GROUPS: SingleGroup[] = [
  {
    key: 'room',
    label: 'Room',
    required: true,
    options: ['Living room', 'Bedroom', 'Home office', 'Dining room', 'Kitchen', 'Kids room', 'Studio apartment', 'Bathroom'],
  },
  {
    key: 'style',
    label: 'Style',
    required: true,
    options: [
      'Modern', 'Minimalist', 'Scandinavian', 'Japandi', 'Mid century modern', 'Industrial',
      'Bohemian', 'Coastal', 'Farmhouse', 'Art Deco', 'Mediterranean', 'Wabi sabi', 'Contemporary luxury',
    ],
  },
  { key: 'mood', label: 'Mood', options: ['Calm', 'Cozy', 'Bright and airy', 'Moody', 'Playful', 'Elegant'] },
  { key: 'palette', label: 'Color palette', options: ['Neutral', 'Warm earth', 'Cool tones', 'Monochrome', 'Pastel', 'Bold and colorful'] },
  { key: 'budget', label: 'Budget feel', options: ['Budget friendly', 'Mid range', 'High end'] },
  { key: 'density', label: 'How full', options: ['Minimal', 'Balanced', 'Fully furnished'] },
  { key: 'lighting', label: 'Lighting', options: ['Natural daylight', 'Golden hour', 'Evening ambient'] },
  { key: 'plants', label: 'Plants', options: ['None', 'A few', 'Lots'] },
]

export const MULTI_GROUPS: MultiGroup[] = [
  {
    key: 'materials',
    label: 'Materials',
    max: 3,
    options: ['Light wood', 'Dark wood', 'Rattan', 'Marble', 'Brass', 'Black metal', 'Linen', 'Velvet', 'Leather', 'Concrete'],
  },
  {
    key: 'extras',
    label: 'Must haves',
    max: 4,
    options: ['Area rug', 'Wall art', 'Curtains', 'Bookshelf', 'Statement lamp', 'Large mirror', 'Accent chair', 'TV wall'],
  },
]

export const NOTE_MAX = 200

export const EMPTY_FILTERS: Filters = {
  room: '', style: '', mood: '', palette: '', budget: '', density: '', lighting: '', plants: '',
  materials: [], extras: [], note: '',
}

// Drops anything that is not one of the known options.
export function sanitizeFilters(input: unknown): Filters | null {
  if (!input || typeof input !== 'object') return null
  const raw = input as Record<string, unknown>
  const out: Filters = { ...EMPTY_FILTERS, materials: [], extras: [] }

  for (const g of SINGLE_GROUPS) {
    const v = raw[g.key]
    if (typeof v === 'string' && g.options.includes(v)) out[g.key] = v
    else if (g.required) return null
  }

  for (const g of MULTI_GROUPS) {
    const v = raw[g.key]
    if (Array.isArray(v)) {
      out[g.key] = v.filter((x): x is string => typeof x === 'string' && g.options.includes(x)).slice(0, g.max)
    }
  }

  if (typeof raw.note === 'string') out.note = raw.note.trim().slice(0, NOTE_MAX)
  return out
}

// Aspect ratios Nano Banana accepts. We pick the closest one to the uploaded photo
// so the output keeps the same framing.
const RATIOS: [string, number][] = [
  ['1:1', 1], ['4:3', 4 / 3], ['3:4', 3 / 4], ['3:2', 3 / 2], ['2:3', 2 / 3],
  ['16:9', 16 / 9], ['9:16', 9 / 16], ['5:4', 5 / 4], ['4:5', 4 / 5], ['21:9', 21 / 9],
]

export function closestAspectRatio(width: number, height: number): string {
  const r = width / height
  return RATIOS.reduce((best, cur) => (Math.abs(cur[1] - r) < Math.abs(best[1] - r) ? cur : best))[0]
}
