import { detectLabelLies } from '../services/labelLiesService.js'

/**
 * POST /api/label-lies
 * Body: { labelData }
 * Returns the label lies analysis as JSON.
 */
export async function analyzeLabelLies(req, res, next) {
  try {
    const { labelData } = req.body
    if (!labelData) return res.status(400).json({ error: 'No label data provided.' })

    const result = await detectLabelLies(labelData)
    res.json(result)
  } catch (err) {
    next(err)
  }
}