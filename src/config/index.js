const { cleanEnv, str, num, url } = require('envalid');
const dotenv = require('dotenv');

dotenv.config();
const env = cleanEnv(process.env, {
  PORT: num({ default: 3000 }),
  DEEPSEEK_API_KEY: str({ default: '' }),
  API_KEY: str({ default: 'secret-api-key' }),
  REDIS_URL: url({ default: 'redis://localhost:6379' }),
  REQUEST_DELAY_MIN: num({ default: 1000 }), 
  REQUEST_DELAY_MAX: num({ default: 3000 }), 
  PUPPETEER_TIMEOUT: num({ default: 30000 }), 
  MAX_PAGES: num({ default: 2 }), 
  MAX_RETRIES: num({ default: 3 }) 
});

module.exports = env;