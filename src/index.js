const express = require('express');
const { rateLimit } = require('express-rate-limit');
const config = require('./config');
const logger = require('./utils/logger');
const { validateScrapeRequest } = require('./middleware/validate');
const { scrapeEbayProducts } = require('./services/scraper');

const app = express();
app.use(express.json());

// Rate limiting middleware
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // Limit each IP to 100 requests per windowMs
});
app.use(limiter);

/**
 * @route GET /api/scrape
 * @desc Scrape eBay products
 * @access Private (requires API key)
 */
app.get('/api/scrape',  validateScrapeRequest, async (req, res) => {
  const searchQuery = req.query.q || 'nike';
  const maxPages = req.query.maxPages || config.MAX_PAGES;

  try {
    const products = await scrapeEbayProducts(searchQuery, maxPages);
    res.json({
      success: true,
      data: products,
      count: products.length
    });
  } catch (error) {
    logger.error(`API error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error(`Server error: ${err.message}`, { stack: err.stack });
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

app.listen(config.PORT, () => {
  logger.info(`Server running on port ${config.PORT}`);
});