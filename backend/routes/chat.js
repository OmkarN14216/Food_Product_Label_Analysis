import express from 'express'
import { chatWithContext } from '../controllers/chatController.js'

export const chatRouter = express.Router()

// POST /api/chat — send a message with product context, get streaming response
chatRouter.post('/', chatWithContext)