import express from 'express'
import multer from 'multer'
import { analyzeLabelLies } from '../controllers/labelLiesController.js'

export const labelLiesRouter = express.Router()

// POST /api/label-lies — detect misleading claims
labelLiesRouter.post('/', analyzeLabelLies)