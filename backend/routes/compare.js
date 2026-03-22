import express from 'express'
import multer from 'multer'
import { compareTwoProducts } from '../controllers/compareController.js'

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true)
    else cb(new Error('Only image files accepted'))
  },
})

export const compareRouter = express.Router()

// POST /api/compare — analyse and compare two products
compareRouter.post('/', upload.fields([
  { name: 'labelA', maxCount: 1 },
  { name: 'labelB', maxCount: 1 },
]), compareTwoProducts)