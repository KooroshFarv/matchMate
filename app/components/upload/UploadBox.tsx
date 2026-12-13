'use client'

import { useRef, useState } from 'react'
import { X } from 'lucide-react'
import { prepareImage, type PreparedImage } from '@/utils/compress'

type UploadBoxProps = {
  image: PreparedImage | null
  onChange: (image: PreparedImage | null) => void
  disabled?: boolean
}

const UploadBox = ({ image, onChange, disabled }: UploadBoxProps) => {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)

  const handleFile = async (file: File | undefined) => {
    if (!file || disabled) return
    setError(null)
    try {
      onChange(await prepareImage(file))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read that image.')
    }
  }

  return (
    <div>
      <div
        className={`relative w-full aspect-[4/3] rounded-xl overflow-hidden flex items-center justify-center text-center
          ${image ? 'bg-black' : 'bg-[#011112c2] border-2 border-dashed'}
          ${dragging ? 'border-[#DCD7C9]' : 'border-gray-400'}
          ${disabled ? 'opacity-70' : 'cursor-pointer'}`}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          handleFile(e.dataTransfer.files[0])
        }}
        onClick={() => !disabled && !image && inputRef.current?.click()}
      >
        {image ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.dataUrl} alt="Your empty room" className="w-full h-full object-contain" />
            {!disabled && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onChange(null)
                }}
                aria-label="Remove photo"
                className="absolute top-3 right-3 rounded-full bg-black/60 p-1.5 text-white hover:bg-black"
              >
                <X size={18} />
              </button>
            )}
          </>
        ) : (
          <div className="px-6 text-[#DCD7C9]">
            <p className="text-lg">Drop a photo of an empty room</p>
            <p className="mt-1 text-sm opacity-70">or click to choose one</p>
            <p className="mt-4 text-xs opacity-60">Tip: shoot from a corner or doorway in good light</p>
          </div>
        )}
      </div>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0])
          e.target.value = ''
        }}
      />
    </div>
  )
}

export default UploadBox
