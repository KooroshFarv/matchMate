'use client'

import { useState } from 'react'

// Drag the handle to compare the empty room with the staged one.
const BeforeAfter = ({ before, after }: { before: string; after: string }) => {
  const [pos, setPos] = useState(50)

  return (
    <div className="relative w-full overflow-hidden rounded-xl bg-black select-none">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={after} alt="Staged room" className="block w-full h-auto" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={before} alt="Original room" className="w-full h-full object-cover" />
      </div>

      <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow" style={{ left: `${pos}%` }}>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white px-2 py-1 text-xs font-semibold text-black shadow">
          ⇆
        </div>
      </div>

      <span className="absolute left-3 top-3 rounded bg-black/60 px-2 py-0.5 text-xs text-white">Before</span>
      <span className="absolute right-3 top-3 rounded bg-black/60 px-2 py-0.5 text-xs text-white">After</span>

      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="Compare before and after"
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  )
}

export default BeforeAfter
