import express from 'express'
import { lookupBarcode } from '../controllers/lookupController.js'

export const lookupRouter = express.Router()

// GET /api/lookup/barcode/:code — fast barcode lookup from Open Food Facts
lookupRouter.get('/barcode/:code', lookupBarcode)