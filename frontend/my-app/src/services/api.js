const BASE = '/api'

/**
 * Stream image analysis via SSE.
 * Returns a ReadableStream reader — useAnalysis handles parsing.
 */
export async function streamImageAnalysis(file, profile = {}) {
  const formData = new FormData()
  formData.append('label', file)
  formData.append('profile', JSON.stringify(profile))

  const res = await fetch(`${BASE}/analyze/image`, {
    method: 'POST',
    body:   formData,
  })

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error ?? `Analysis failed (${res.status})`)
  }

  return res.body.getReader()
}

/**
 * Stream barcode analysis via SSE.
 * Returns a ReadableStream reader.
 */
export async function streamBarcodeAnalysis(barcode, profile = {}) {
  const res = await fetch(`${BASE}/analyze/barcode`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ barcode, profile }),
  })

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error ?? `Analysis failed (${res.status})`)
  }

  return res.body.getReader()
}

/**
 * Parse a single SSE chunk string into { event, data } or null.
 */
export function parseSSEChunk(raw) {
  const eventMatch = raw.match(/event:\s*(.+)/)
  const dataMatch  = raw.match(/data:\s*(.+)/)
  if (!eventMatch || !dataMatch) return null
  try {
    return { event: eventMatch[1].trim(), data: JSON.parse(dataMatch[1]) }
  } catch {
    return null
  }
}

/**
 * Quick barcode lookup from Open Food Facts (no analysis).
 */
export async function lookupBarcode(code) {
  try {
    const res = await fetch(`${BASE}/lookup/barcode/${code}`)
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

/**
 * Ping backend to check it's alive.
 */
export async function healthCheck() {
  try {
    const res = await fetch(`${BASE}/health`)
    return res.ok
  } catch {
    return false
  }
}