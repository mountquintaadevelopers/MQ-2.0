/**
 * Shrinks a picture in the browser before it is uploaded (blog cover and image blocks):
 * WebP, at most 2000px wide; quality 0.85 → 0.75 → 0.65, then 20% narrower, again and again, until it is
 * under 200 KB. (A browser that can't make WebP - old Safari - gets a JPEG the same way.)
 *
 *   const { blob, type, width, height } = await imageToWebp(file)
 */
const MAX_WIDTH = 2000
const MAX_BYTES = 200 * 1024
const QUALITIES = [0.85, 0.75, 0.65]

const toBlob = (canvas, type, quality) => new Promise((resolve) => canvas.toBlob(resolve, type, quality))

export async function imageToWebp(file) {
  if (!file?.type?.startsWith('image/')) throw new Error('Please choose an image file (WebP, JPEG, PNG, AVIF or GIF).')
  let bitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error('This image could not be read. Try another file.')
  }

  let width = Math.min(bitmap.width, MAX_WIDTH)
  let smallest = null
  let type = 'image/webp'
  for (let round = 0; round < 12 && width >= 200; round++) {
    const height = Math.round((bitmap.height * width) / bitmap.width)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    canvas.getContext('2d').drawImage(bitmap, 0, 0, width, height)
    for (const quality of QUALITIES) {
      let blob = await toBlob(canvas, type, quality)
      if (blob && blob.type !== type) {
        // no WebP in this browser
        type = 'image/jpeg'
        blob = await toBlob(canvas, type, quality)
      }
      if (!blob) continue
      if (!smallest || blob.size < smallest.blob.size) smallest = { blob, type, width, height }
      if (blob.size <= MAX_BYTES) {
        bitmap.close?.()
        return { blob, type, width, height }
      }
    }
    width = Math.round(width * 0.8)
  }
  bitmap.close?.()
  if (!smallest) throw new Error('This image could not be converted. Try another file.')
  return smallest
}
