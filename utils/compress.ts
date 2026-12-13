// Resizes a photo in the browser and returns it as a JPEG data URL,
// so it can go straight to the API without an image host.

export type PreparedImage = {
  dataUrl: string
  width: number
  height: number
}

export function prepareImage(file: File, maxSide = 1536, quality = 0.85): Promise<PreparedImage> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('Please choose an image file.'))

    const url = URL.createObjectURL(file)
    const img = new Image()

    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
      const width = Math.round(img.width * scale)
      const height = Math.round(img.height * scale)

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        URL.revokeObjectURL(url)
        return reject(new Error('Could not read the image.'))
      }
      ctx.drawImage(img, 0, 0, width, height)
      URL.revokeObjectURL(url)
      resolve({ dataUrl: canvas.toDataURL('image/jpeg', quality), width, height })
    }

    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Could not read the image. HEIC photos may need to be converted to JPG first.'))
    }

    img.src = url
  })
}
