class BaseScraper {
  constructor(browser) {
    this.browser = browser;
  }

  /**
   * Scrapes listings based on criteria.
   * @param {Object} criteria
   * @param {number} criteria.budget
   * @param {string[]} criteria.brands
   * @param {number} criteria.mileage
   * @param {string} criteria.type
   * @param {string} criteria.zip
   * @returns {Promise<VehicleListing[]>}
   */
  async scrape(criteria) {
    throw new Error('Method "scrape" must be implemented');
  }
}

module.exports = BaseScraper;
