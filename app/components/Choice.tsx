'use client'
import Link from 'next/link'

const ChoicePage = () => {
  return (
    <section className="flex flex-col items-center justify-center min-h-[80vh] px-6 text-center">
      <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#3F4F44]">AI virtual staging</p>
      <h1 className="max-w-3xl text-4xl md:text-6xl font-bold leading-tight">
        Show us an empty room.
        <br />
        We will furnish it.
      </h1>
      <p className="mt-6 max-w-xl text-lg text-gray-600">
        Upload a photo, pick a style, mood, palette and materials, and see your space furnished in seconds.
        Your walls, windows and floor stay exactly as they are.
      </p>
      <Link
        href="/design"
        className="mt-10 bg-[#011112] text-[#DCD7C9] px-8 py-4 rounded-md text-lg hover:bg-[#2C3930] transition"
      >
        Stage my room
      </Link>
      <p className="mt-4 text-xs text-gray-500">Claude plans the layout. Google Nano Banana does the staging.</p>
    </section>
  )
}

export default ChoicePage
