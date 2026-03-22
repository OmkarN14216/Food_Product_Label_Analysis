import express from 'express'
import multer from 'multer'
import { analyzeLabel, analyzeBarcode } from '../controllers/analyzeController.js'

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true)
    else cb(new Error('Only image files accepted'))
  },
})

export const analyzeRouter = express.Router()

// POST /api/analyze/image
// Accepts: label (required), labelFront (optional)
analyzeRouter.post(
  '/image',
  upload.fields([
    { name: 'label',      maxCount: 1 },
    { name: 'labelFront', maxCount: 1 },
  ]),
  analyzeLabel,
)

// POST /api/analyze/barcode
analyzeRouter.post('/barcode', analyzeBarcode)