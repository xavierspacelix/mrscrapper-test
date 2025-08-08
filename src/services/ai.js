const axios = require('axios');
const config = require('../config');
const logger = require('../utils/logger');

/**
 * Summarize text using Deepseek API
 * @param {string} text - Text to summarize
 * @returns {Promise<string>} Summarized text or original text if API fails
 */
async function summarizeText(text) {
  if (!config.DEEPSEEK_API_KEY || !text || text === '-') {
    return text;
  }

  try {
    const response = await axios.post(
      'https://api.deepseek.com/v1/summarize',
      { text },
      { headers: { Authorization: `Bearer ${config.DEEPSEEK_API_KEY}` } }
    );
    return response.data.summary || text;
  } catch (error) {
    logger.warn(`Deepseek API error: ${error.message}`);
    return text;
  }
}

module.exports = { summarizeText };