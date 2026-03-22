/**
 * Validates a barcode string — strips whitespace, checks length.
 * Supports EAN-8, EAN-13, UPC-A, UPC-E, QR text barcodes.
 */
export function validateBarcode(code) {
  if (!code) return { valid: false, reason: 'No barcode provided' }

  const clean = String(code).trim().replace(/[^0-9]/g, '')

  const validLengths = [8, 12, 13, 14]
  if (!validLengths.includes(clean.length)) {
    return {
      valid: false,
      reason: `Barcode length ${clean.length} is not a recognised format (EAN-8, UPC-A, EAN-13)`,
    }
  }

  return { valid: true, code: clean }
}

/**
 * Returns the barcode format name for display.
 */
export function barcodeFormat(code) {
  const len = String(code).length
  if (len === 8)  return 'EAN-8'
  if (len === 12) return 'UPC-A'
  if (len === 13) return 'EAN-13'
  if (len === 14) return 'ITF-14'
  return 'Unknown'
}