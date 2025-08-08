# eBay Product Scraper API

A production-ready Node.js API for scraping eBay product listings with AI-powered description summarization.

## Features
- Scrapes product name, price, and description from eBay search results.
- Handles pagination with a configurable maximum number of pages.
- Integrates with Deepseek API for optional description summarization.
- Includes rate limiting and input validation for security and reliability.
- Comprehensive logging with Winston for debugging and monitoring.
- Unit tests with Jest for reliability.
- Checks eBay's robots.txt for compliance.
- Returns results in JSON format with proper error handling.
- Supports Docker for easy deployment.

## Prerequisites
- **Node.js**: Version 16 or higher.
- **Redis**: Optional, for caching (default: `redis://localhost:6379`).
- **Deepseek API Key**: Optional, for description summarization (sign up at [Deepseek](https://www.deepseek.com)).
- **Docker**: Optional, for containerized deployment.

## Installation
1. **Clone the repository**:
   ```bash
   git clone https://github.com/xavierspacelix/mrscrapper-test.git
   cd mrscrapper-test
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Create a `.env` file**:
   Copy the provided `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

4. **Configure environment variables** in `.env`:
   ```plaintext
   PORT=3001
   DEEPSEEK_API_KEY=your_deepseek_api_key
   REDIS_URL=redis://localhost:6379
   REQUEST_DELAY_MIN=1000
   REQUEST_DELAY_MAX=3000
   PUPPETEER_TIMEOUT=30000
   MAX_PAGES=2
   MAX_RETRIES=3
   ```
   - **PORT**: Port for the server (e.g., `3001`).
   - **DEEPSEEK_API_KEY**: Obtain from Deepseek for summarization (leave empty to use raw descriptions).
   - **REDIS_URL**: Redis connection URL (optional).
   - **REQUEST_DELAY_MIN/MAX**: Random delay range (in ms) between requests to respect eBay's rate limits.
   - **PUPPETEER_TIMEOUT**: Timeout for Puppeteer page loading (in ms).
   - **MAX_PAGES**: Default maximum pages to scrape.
   - **MAX_RETRIES**: Maximum retry attempts for failed page loads.

## Usage
1. **Start the server**:
   ```bash
   npm start
   ```

2. **Make API requests**:
   Use cURL or a tool like Postman to call the endpoint:
   ```bash
   curl "http://localhost:3001/api/scrape?q=nike&maxPages=2"
   ```

## API Endpoint
```
GET /api/scrape
```

**Query Parameters**:
- `q`: Search query (default: `nike`).
- `maxPages`: Maximum number of pages to scrape (default: `2`, max: `10`).

**Response Format**:
```json
{
  "success": true,
  "data": [
    {
      "name": "Nike Air Max 270",
      "price": "$129.99",
      "description": "Comfortable running shoes with Air cushioning."
    },
    {
      "name": "Nike Dri-FIT Shirt",
      "price": "$29.99",
      "description": "-"
    }
  ],
  "count": 2
}
```

**Error Responses**:
- **400 Bad Request**: Invalid query parameters (e.g., `maxPages` not a number or exceeds 10).
- **500 Internal Server Error**: Scraping or server failure (check logs for details).

## Running Tests
Run unit tests to verify functionality:
```bash
npm test
```

## Deployment
### Local
Run directly with Node.js:
```bash
npm start
```

### Docker
1. Ensure Docker and Docker Compose are installed.
2. Build and run:
   ```bash
   docker-compose up -d
   ```
3. The API will be available at `http://localhost:3001` (or the port specified in `.env`).

## Dependencies
- **axios**: For HTTP requests to Deepseek API.
- **dotenv**: For environment variable management.
- **envalid**: For environment variable validation.
- **express**: Web framework for the API.
- **express-rate-limit**: For rate limiting requests.
- **express-validator**: For input validation.
- **puppeteer**: For web scraping.
- **robotstxt**: For checking robots.txt compliance.
- **winston**: For logging.
- **jest**: For unit testing.

## Error Handling
- Returns appropriate HTTP status codes (400, 500).
- Errors are logged to `logs/error.log` and `logs/combined.log`.
- Missing data (e.g., price, description) is replaced with `-`.
- Rate limiting prevents abuse (100 requests per 15 minutes per IP).

## Troubleshooting
### SSL Certificate Errors
If you encounter `net::ERR_CERT_COMMON_NAME_INVALID`:
- The code temporarily uses `ignoreHTTPSErrors: true` for development.
- For production, use a proxy service (e.g., BrightData) or ensure your network supports modern TLS/SSL.
- Update Puppeteer to the latest version:
  ```bash
  npm install puppeteer@latest
  ```

### robots.txt Errors
If you see `Failed to check robots.txt`:
- Ensure `robotstxt` is installed (`npm install robotstxt`).
- For development, the code proceeds if robots.txt check fails.
- For production, ensure compliance with eBay's terms of service.

## Notes
- **Deepseek API**: Optional. If `DEEPSEEK_API_KEY` is not provided, raw product descriptions are returned.
- **eBay Compliance**: The scraper checks eBay's robots.txt and includes random delays (1-3 seconds) to respect rate limits. For production, consider using the official eBay API to avoid legal issues.
- **Production Enhancements**:
  - Use a proxy rotation service to prevent IP blocking.
  - Add Redis caching for repeated queries.
  - Integrate with monitoring tools (e.g., Prometheus, New Relic) for performance metrics.
- **Logs**: Check `logs/combined.log` and `logs/error.log` for debugging.

## License
MIT License