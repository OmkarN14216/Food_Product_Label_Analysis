import sharp from 'sharp'

/**
 * Preprocess an image buffer before sending to Gemini Vision.
 * Steps: resize if too large → convert to JPEG → enhance contrast.
 * Returns a base64 string ready for the Gemini API.
 */
export async function preprocessImage(buffer, mimeType) {
  try {
    let pipeline = sharp(buffer)

    const metadata = await pipeline.metadata()

    // Upscale small images — Gemini reads small text better at ≥1000px
    if (metadata.width < 1000) {
      const scale = Math.ceil(1000 / metadata.width)
      pipeline = pipeline.resize({
        width: metadata.width * scale,
        height: metadata.height * scale,
        kernel: sharp.kernel.lanczos3,
      })
    }

    // Cap very large images to 2400px wide to stay under Gemini size limits
    if (metadata.width > 2400) {
      pipeline = pipeline.resize({ width: 2400, withoutEnlargement: true })
    }

    // Normalise contrast and convert to JPEG for consistency
    const processed = await pipeline
      .normalise()          // stretch histogram to improve contrast
      .sharpen()            // enhance edges (helps with thin label text)
      .jpeg({ quality: 90 })
      .toBuffer()

    return {
      base64: processed.toString('base64'),
      mimeType: 'image/jpeg',
    }
  } catch (err) {
    // If sharp fails (e.g. unsupported format), fall back to raw input
    console.warn('[preprocess] sharp failed, using raw input:', err.message)
    return {
      base64: buffer.toString('base64'),
      mimeType,
    }
  }
}