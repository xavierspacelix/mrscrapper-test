const { scrapeEbayProducts } = require('../src/services/scraper');
const puppeteer = require('puppeteer');

jest.mock('puppeteer');

describe('Scraper Service', () => {
  it('should return products with valid data', async () => {
    const mockBrowser = {
      newPage: jest.fn().mockResolvedValue({
        goto: jest.fn(),
        evaluate: jest.fn().mockResolvedValue([
          {
            name: 'Test Product',
            price: '$99.99',
            link: 'https://ebay.com/item/123'
          }
        ]),
        close: jest.fn()
      }),
      close: jest.fn()
    };
    puppeteer.launch.mockResolvedValue(mockBrowser);

    const products = await scrapeEbayProducts('test', 1);
    expect(products).toBeInstanceOf(Array);
    expect(products[0]).toHaveProperty('name', 'Test Product');
    expect(products[0]).toHaveProperty('price', '$99.99');
    expect(products[0]).toHaveProperty('description');
  });
});