const BaseScraper = require('./baseScraper');
const VehicleListing = require('../models/listing');

class FacebookScraper extends BaseScraper {
  constructor(browser) {
    super(browser);
  }

  async scrape(criteria) {
    const page = await this.browser.newPage();
    const listings = [];

    try {
      // Construct URL
      // FB Marketplace structure: https://www.facebook.com/marketplace/[location]/vehicles?minPrice=[min]&maxPrice=[max]&make=[make]&model=[model]&mileage=[mileage]
      // Location is usually a city slug or ID. "utah" or "salt-lake-city" might work.
      // Or https://www.facebook.com/marketplace/category/vehicles?

      let url = 'https://www.facebook.com/marketplace/saltlakecity/vehicles';

      const params = [];
      if (criteria.budget) {
        params.push(`maxPrice=${criteria.budget}`);
      }

      if (criteria.mileage) {
        params.push(`maxMileage=${criteria.mileage}`);
      }

      if (criteria.type) {
          // FB uses specific IDs for body styles, which is hard to map without a dictionary.
          // We'll skip for now or try to use a query search.
      }

      if (criteria.brands && criteria.brands.length > 0) {
          // FB search query
          // https://www.facebook.com/marketplace/saltlakecity/search?query=[Query]
          // If brand is present, it's better to use the search endpoint than the category endpoint if we want specific makes
          url = 'https://www.facebook.com/marketplace/saltlakecity/search';
          params.push(`query=${encodeURIComponent(criteria.brands.join(' '))}`);
      }

      if (params.length > 0) {
          url += '?' + params.join('&');
      }

      console.log(`Navigating to Facebook Marketplace URL: ${url}`);

      // Set User Agent to avoid immediate blocking
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');

      await page.goto(url, { waitUntil: 'networkidle2' });

      // Check for login wall or anti-bot
      // This is a "best effort" scraper.

      // Wait for listings
      try {
          await page.waitForSelector('div[role="article"]', { timeout: 5000 });
      } catch (e) {
          console.log('No listings found or timeout waiting for selector on Facebook.');
      }

      listings.push(...await page.evaluate(() => {
        const items = [];
        const articles = document.querySelectorAll('div[role="article"]'); // FB listings often use role="article" or specific classes

        articles.forEach(article => {
           // We need to extract data from within the article
           // The structure changes frequently. We'll look for text nodes.
           const text = article.innerText;
           const lines = text.split('\n');

           // Heuristics:
           // Price usually starts with $
           // Title is usually the first or second line

           let price = 'Unknown';
           let title = 'Unknown';
           let mileage = 'Unknown';
           let link = '';

           // Find link
           const anchor = article.querySelector('a');
           if (anchor) {
               link = anchor.href;
               // FB links might be relative
               if (link.startsWith('/')) {
                   link = 'https://www.facebook.com' + link;
               }
           }

           // Find price
           const priceMatch = text.match(/\$[\d,]+/);
           if (priceMatch) price = priceMatch[0];

           // Find mileage
           const mileageMatch = text.match(/([\d,]+K?)\s*km|miles/i);
           // FB often uses '123K miles'
           if (mileageMatch) mileage = mileageMatch[0];

           // Title heuristic: Longest line or first line that isn't price
           // This is very rough.
           title = lines.find(l => l.length > 10 && !l.includes('$') && !l.includes('miles')) || lines[0];

           // Split title into make/model if possible
           const parts = title.split(' ');
           const make = parts[0] || 'Unknown';
           const model = parts.slice(1).join(' ') || 'Unknown';

           if (link) {
               items.push({
                   make,
                   model,
                   price,
                   mileage,
                   link,
                   source: 'Facebook'
               });
           }
        });
        return items;
      }));

    } catch (error) {
      console.error('Error scraping Facebook:', error);
    } finally {
      await page.close();
    }

    return listings.map(l => new VehicleListing(l.make, l.model, l.price, l.mileage, l.link, l.source));
  }
}

module.exports = FacebookScraper;
