import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { analyzeRouter }    from './routes/analyze.js'
import { lookupRouter }     from './routes/lookup.js'
import { chatRouter }       from './routes/chat.js'
import { labelLiesRouter }  from './routes/labelLies.js'
import { compareRouter }    from './routes/compare.js'
import { errorHandler }     from './middleware/errorHandler.js'
import { rateLimiter }      from './middleware/rateLimiter.js'

dotenv.config()

const app  = express()
const PORT = process.env.PORT || 3001

app.use(cors({ origin: 'http://localhost:5173' }))
app.use(express.json({ limit: '10mb' }))
app.use(rateLimiter)

app.use('/api/analyze',     analyzeRouter)
app.use('/api/lookup',      lookupRouter)
app.use('/api/chat',        chatRouter)
app.use('/api/label-lies',  labelLiesRouter)
app.use('/api/compare',     compareRouter)

app.get('/api/health', (req, res) => res.json({ status: 'ok', version: '1.0.0' }))

app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`LabelWise backend running on http://localhost:${PORT}`)
})