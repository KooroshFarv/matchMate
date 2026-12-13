'use client'

import { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import Navbar from '../components/Navbar'
import UploadBox from '../components/upload/UploadBox'
import StyleSelector from '../components/upload/StyleSelector'
import BeforeAfter from '../components/upload/BeforeAfter'
import { EMPTY_FILTERS, type Filters } from '@/lib/options'
import type { PreparedImage } from '@/utils/compress'

type Plan = {
  roomSummary: string
  keepAsIs: string[]
  furniture: { item: string; placement: string }[]
}

const STEPS = ['Reading your room', 'Planning the layout', 'Placing furniture', 'Adding the finishing touches']

export default function DesignPage() {
  const [image, setImage] = useState<PreparedImage | null>(null)
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS)
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(0)
  const [resultUrl, setResultUrl] = useState<string | null>(null)
  const [plan, setPlan] = useState<Plan | null>(null)
  const [error, setError] = useState<string | null>(null)
  const resultRef = useRef<HTMLDivElement | null>(null)

  const ready = !!image && !!filters.room && !!filters.style

  // Rotate the status text while the pipeline runs. The steps are a guide, not live progress.
  useEffect(() => {
    if (!loading) return
    setStep(0)
    const id = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 6000)
    return () => clearInterval(id)
  }, [loading])

  const generate = async () => {
    if (!image || !ready) return
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: image.dataUrl, width: image.width, height: image.height, filters }),
      })
      const data = await res.json().catch(() => ({}))

      if (!res.ok || !data.resultUrl) {
        throw new Error(data.error || 'Something went wrong. Please try again.')
      }

      setResultUrl(data.resultUrl)
      setPlan(data.plan ?? null)
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Something went wrong.'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const startOver = () => {
    setImage(null)
    setResultUrl(null)
    setPlan(null)
    setError(null)
    setFilters(EMPTY_FILTERS)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10 md:py-16">
        <h1 className="text-3xl md:text-4xl font-bold">Stage your room</h1>
        <p className="mt-2 text-gray-600">Upload an empty space, choose the look, and we will furnish it.</p>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div className="lg:sticky lg:top-8 self-start">
            <p className="mb-2 text-sm font-semibold text-gray-900">
              1. Your photo <span className="text-red-600">*</span>
            </p>
            <UploadBox
              image={image}
              disabled={loading}
              onChange={(img) => {
                setImage(img)
                setResultUrl(null)
                setPlan(null)
              }}
            />
          </div>

          <div>
            <p className="mb-4 text-sm font-semibold text-gray-900">2. Choose the look</p>
            <StyleSelector filters={filters} onChange={setFilters} disabled={loading} />

            <button
              type="button"
              onClick={generate}
              disabled={!ready || loading}
              className="mt-8 flex w-full items-center justify-center gap-3 rounded-md bg-[#011112] px-6 py-4 text-lg text-[#DCD7C9] transition hover:bg-[#2C3930] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading && <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#DCD7C9] border-t-transparent" />}
              {loading ? `${STEPS[step]}…` : resultUrl ? 'Generate again' : 'Stage my room'}
            </button>

            {!ready && !loading && (
              <p className="mt-2 text-sm text-gray-500">Upload a photo and pick a room and a style to start.</p>
            )}
            {loading && <p className="mt-2 text-sm text-gray-500">This usually takes 20 to 40 seconds.</p>}
            {error && !loading && <p className="mt-2 text-sm text-red-600">{error}</p>}
          </div>
        </div>

        {resultUrl && image && (
          <section ref={resultRef} className="mt-16 scroll-mt-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-2xl md:text-3xl font-bold">
                Your {filters.style} {filters.room.toLowerCase()}
              </h2>
              <div className="flex gap-3">
                <a
                  href={resultUrl}
                  download="match-mate-staged-room.png"
                  className="rounded-md border border-[#011112] px-4 py-2 text-sm hover:bg-[#011112] hover:text-[#DCD7C9] transition"
                >
                  Download
                </a>
                <button
                  onClick={startOver}
                  className="rounded-md border border-gray-300 px-4 py-2 text-sm hover:border-[#011112] transition"
                >
                  Start over
                </button>
              </div>
            </div>

            <div className="mt-6">
              <BeforeAfter before={image.dataUrl} after={resultUrl} />
              <p className="mt-2 text-center text-xs text-gray-500">Drag across the image to compare</p>
            </div>

            {plan && (
              <div className="mt-10 grid gap-8 md:grid-cols-2">
                <div className="rounded-xl bg-[#011112c2] p-6 text-[#DCD7C9]">
                  <h3 className="text-lg font-semibold">What we placed</h3>
                  <ul className="mt-4 space-y-3 text-sm">
                    {plan.furniture.map((f, i) => (
                      <li key={i}>
                        <span className="font-semibold">{f.item}</span>
                        <span className="opacity-80"> · {f.placement}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold">What we kept</h3>
                  <p className="mt-2 text-sm text-gray-600">{plan.roomSummary}</p>
                  <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-gray-700">
                    {plan.keepAsIs.map((k, i) => (
                      <li key={i}>{k}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </section>
        )}
      </main>
    </>
  )
}
