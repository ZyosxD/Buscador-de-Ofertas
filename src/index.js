const puppeteer = require('puppeteer');
const yargs = require('yargs/yargs');
const { hideBin } = require('yargs/helpers');
const Table = require('cli-table3');
const KSLScraper = require('./scrapers/kslScraper');
const FacebookScraper = require('./scrapers/facebookScraper');

async function main() {
  const argv = yargs(hideBin(process.argv))
    .option('budget', {
      alias: 'b',
      type: 'number',
      description: 'Maximum budget',
    })
    .option('brands', {
      alias: 'B',
      type: 'string',
      description: 'Preferred brands (comma separated)',
    })
    .option('mileage', {
      alias: 'm',
      type: 'number',
      description: 'Mileage limit',
    })
    .option('type', {
      alias: 't',
      type: 'string',
      description: 'Vehicle type (sedan, SUV, etc.)',
    })
    .option('zip', {
      alias: 'z',
      type: 'string',
      description: 'ZIP code for search',
    })
    .help()
    .argv;

  const criteria = {
    budget: argv.budget,
    brands: argv.brands ? argv.brands.split(',').map(s => s.trim()) : [],
    mileage: argv.mileage,
    type: argv.type,
    zip: argv.zip
  };

  console.log('Searching with criteria:', criteria);

  const browser = await puppeteer.launch({
    headless: "new",
    args: ['--no-sandbox', '--disable-setuid-sandbox'] // Needed for some environments
  });

  const scrapers = [
    new KSLScraper(browser),
    new FacebookScraper(browser)
  ];

  try {
    const results = await Promise.all(scrapers.map(scraper => scraper.scrape(criteria)));
    const allListings = results.flat();

    if (allListings.length === 0) {
      console.log('No listings found.');
    } else {
      const table = new Table({
        head: ['Make', 'Model', 'Price', 'Mileage', 'Source', 'Link'],
        colWidths: [15, 20, 15, 15, 15, 50],
        wordWrap: true
      });

      allListings.forEach(listing => {
        table.push([
          listing.make,
          listing.model,
          listing.price,
          listing.mileage,
          listing.source,
          listing.link
        ]);
      });

      console.log(table.toString());
    }
  } catch (error) {
    console.error('An error occurred:', error);
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  main();
}
