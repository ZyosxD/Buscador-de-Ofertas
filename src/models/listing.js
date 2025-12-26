class VehicleListing {
  /**
   * @param {string} make
   * @param {string} model
   * @param {string|number} price
   * @param {string|number} mileage
   * @param {string} link
   * @param {string} source - 'KSL' or 'Facebook'
   */
  constructor(make, model, price, mileage, link, source) {
    this.make = make || 'Unknown';
    this.model = model || 'Unknown';
    this.price = price || 'Unknown';
    this.mileage = mileage || 'Unknown';
    this.link = link || '';
    this.source = source || 'Unknown';
  }

  toString() {
    return `Make: ${this.make}, Model: ${this.model}, Price: ${this.price}, Mileage: ${this.mileage}, Link: ${this.link}, Source: ${this.source}`;
  }
}

module.exports = VehicleListing;
