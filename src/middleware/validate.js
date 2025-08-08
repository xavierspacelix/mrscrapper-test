const { query, validationResult } = require('express-validator');

/**
 * Validation rules for scrape endpoint
 */
const validateScrapeRequest = [
  query('q')
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Search query must be a non-empty string'),
  query('maxPages')
    .optional()
    .isInt({ min: 1, max: 10 })
    .toInt()
    .withMessage('maxPages must be an integer between 1 and 10'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    next();
  }
];

module.exports = { validateScrapeRequest };