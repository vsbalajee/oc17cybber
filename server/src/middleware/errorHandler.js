import logger from '../logger.js'

export function errorHandler(err, req, res, next) {
  logger.error('Unhandled error', { message: err.message, stack: err.stack })
  if (res.headersSent) return next(err)
  res.status(500).json({ error: 'Internal server error' })
}
