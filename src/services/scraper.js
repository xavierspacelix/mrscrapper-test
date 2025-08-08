
const puppeteer = require('puppeteer');
const config = require('../config');
const logger = require('../utils/logger');
const { summarizeText } = require('./ai');
const robotsTxt = require('robotstxt');

/**
 * Check if scraping is allowed by robots.txt
 * @param {string} url - URL to check
 * @returns {Promise<boolean>} Whether scraping is allowed
 */
async function checkRobotsTxt(url) {
  try {
    const robots = new robotsTxt();
    await robots.fetch(new URL(url).origin + '/robots.txt');
    return robots.isAllowed(url, 'CustomBot/1.0');
  } catch (error) {
    logger.warn(`Failed to check robots.txt: ${error.message}`);
    return true; // Proceed if robots.txt check fails
  }
}

/**
 * Load page with retry mechanism
 * @param {Object} page - Puppeteer page object
 * @param {string} url - URL to load
 * @param {number} retries - Number of retries
 * @returns {Promise<void>}
 */
async function loadPageWithRetry(page, url, retries = config.MAX_RETRIES) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await page.goto(url, {
        waitUntil: 'networkidle2',
        timeout: config.PUPPETEER_TIMEOUT,
        // Ignore HTTPS errors for development (remove in production)
        ignoreHTTPSErrors: true
      });
      return;
    } catch (error) {
      logger.warn(`Attempt ${attempt} failed for ${url}: ${error.message}`);
      if (attempt === retries) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
    }
  }
}

/**
 * Scrape eBay products
 * @param {string} searchQuery - Search query
 * @param {number} maxPages - Maximum pages to scrape
 * @returns {Promise<Array>} Array of product objects
 */
async function scrapeEbayProducts(searchQuery, maxPages) {
  const baseUrl = `https://www.ebay.com/sch/i.html?_from=R40&_nkw=${encodeURIComponent(searchQuery)}&_sacat=0&rt=nc`;
  
  // Check robots.txt
  if (!(await checkRobotsTxt(baseUrl))) {
    logger.error('Scraping disallowed by robots.txt');
    throw new Error('Scraping disallowed by robots.txt');
  }

  const browser = await puppeteer.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    ]
  });
  const products = [];
  let currentPage = 1;

  try {
    while (currentPage <= maxPages) {
      const page = await browser.newPage();
      const url = `${baseUrl}&_pgn=${currentPage}`;
      
      logger.info(`Scraping page ${currentPage}: ${url}`);
      await loadPageWithRetry(page, url);

      const pageProducts = await page.evaluate(() => {
        const items = Array.from(document.querySelectorAll('.s-item'));
        return items.map(item => ({
          name: item.querySelector('.s-item__title')?.textContent.trim() || '-',
          price: item.querySelector('.s-item__price')?.textContent.trim() || '-',
          link: item.querySelector('.s-item__link')?.href || '-'
        }));
      });

      // Process product details in parallel
      const productPromises = pageProducts.map(async product => {
        if (product.link === '-') {
          return { name: product.name, price: product.price, description: '-' };
        }

        const detailPage = await browser.newPage();
        try {
          await loadPageWithRetry(detailPage, product.link);
          const description = await detailPage.evaluate(() => {
            const descElement = document.querySelector('#desc_ifr');
            return descElement?.contentDocument?.querySelector('body')?.textContent.trim() || '-';
          });

          const summarizedDescription = await summarizeText(description);
          return {
            name: product.name,
            price: product.price,
            description: summarizedDescription
          };
        } finally {
          await detailPage.close();
        }
      });

      const pageResults = await Promise.all(productPromises.map(p => p.catch(e => {
        logger.error(`Error processing product: ${e.message}`);
        return { name: '-', price: '-', description: '-' };
      })));
      products.push(...pageResults);

      await page.close();
      currentPage++;

      // Check for next page
      const hasNextPage = await page.evaluate(() => {
        return !!document.querySelector('.pagination__next:not(.pagination__next--disabled)');
      });
      if (!hasNextPage) break;

      // Random delay to respect eBay rate limits
      await new Promise(resolve => setTimeout(resolve, Math.random() * (config.REQUEST_DELAY_MAX - config.REQUEST_DELAY_MIN) + config.REQUEST_DELAY_MIN));
    }
  } catch (error) {
    logger.error(`Scraping error: ${error.message}`);
    throw error;
  } finally {
    await browser.close();
  }

  return products;
}

module.exports = { scrapeEbayProducts };