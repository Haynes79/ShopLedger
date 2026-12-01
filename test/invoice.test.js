var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

test('#1001 invoice resolves 5% and 12% rates from HSN', function () {
  // Saved lines carry HSN but can omit the explicit GST percentage.
  var order = {
    id: 1001,
    coupon: '',
    items: [
      { name: 'Rice', price: 100, qty: 2, hsn: '1006' },
      { name: 'Ghee', price: 100, qty: 1, hsn: '0405' }
    ]
  };

  var figures = invoice.computeInvoiceFigures(order);
  var checkout = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(figures, {
    subtotal: 300,
    discount: 0,
    tax: 22,
    cgst: 11,
    sgst: 11,
    total: 322,
    rows: [
      { name: 'Rice', sku: '-', hsn: '1006', qty: 2, price: 100, gstPercent: 5, line: 200, lineTax: 10 },
      { name: 'Ghee', sku: '-', hsn: '0405', qty: 1, price: 100, gstPercent: 12, line: 100, lineTax: 12 }
    ]
  });
  assert.deepEqual(checkout.lines.map(function (line) { return line.gstPercent; }), [5, 12]);
  assert.equal(checkout.tax, 22);
  assert.equal(checkout.total, 322);
});

test('#1002 invoice applies SAVE10 before GST', function () {
  // An explicit percentage isolates coupon timing from the rate fallback.
  var order = {
    id: 1002,
    coupon: 'SAVE10',
    items: [{ name: 'Rice', price: 100, qty: 6, hsn: '1006', gstRate: 5 }]
  };

  var figures = invoice.computeInvoiceFigures(order);
  var checkout = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(figures, {
    subtotal: 600,
    discount: 60,
    tax: 27,
    cgst: 13.5,
    sgst: 13.5,
    total: 567,
    rows: [
      { name: 'Rice', sku: '-', hsn: '1006', qty: 6, price: 100, gstPercent: 5, line: 600, lineTax: 27 }
    ]
  });
  assert.equal(checkout.discount, 60);
  assert.equal(checkout.tax, 27);
  assert.equal(checkout.total, figures.total);
});

test('#1004 invoice honours the SAVE10 cap', function () {
  var order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [{ name: 'Groundnut oil', price: 280, qty: 8, hsn: '1508', gstRate: 5 }]
  };

  var figures = invoice.computeInvoiceFigures(order);
  var checkout = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(figures, {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    rows: [
      { name: 'Groundnut oil', sku: '-', hsn: '1508', qty: 8, price: 280, gstPercent: 5, line: 2240, lineTax: 104.5 }
    ]
  });
  assert.equal(checkout.discount, 150);
  assert.equal(checkout.tax, 104.5);
  assert.equal(checkout.total, 2194.5);
});

test('CURRENT BEHAVIOUR: #1008 invoice matches checkout at 18% without a coupon', function () {
  var order = {
    id: 1008,
    coupon: '',
    items: [
      { name: 'Tea', price: 100, qty: 2, hsn: '0902' },
      { name: 'Syrup', price: 100, qty: 1, hsn: '2106', gstRate: 18 }
    ]
  };

  var figures = invoice.computeInvoiceFigures(order);
  var checkout = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(figures, {
    subtotal: 300,
    discount: 0,
    tax: 54,
    cgst: 27,
    sgst: 27,
    total: 354,
    rows: [
      { name: 'Tea', sku: '-', hsn: '0902', qty: 2, price: 100, gstPercent: 18, line: 200, lineTax: 36 },
      { name: 'Syrup', sku: '-', hsn: '2106', qty: 1, price: 100, gstPercent: 18, line: 100, lineTax: 18 }
    ]
  });
  assert.deepEqual(checkout.lines.map(function (line) { return line.tax; }), [36, 18]);
  assert.equal(checkout.discount, figures.discount);
  assert.equal(checkout.tax, figures.tax);
  assert.equal(checkout.cgst, figures.cgst);
  assert.equal(checkout.sgst, figures.sgst);
  assert.equal(checkout.total, figures.total);
});

test('invoice matches checkout for mixed GST slabs and a capped coupon', function () {
  var order = {
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', price: 500, qty: 2, hsn: '1006' },
      { name: 'Ghee', price: 620, qty: 2, hsn: '0405' }
    ]
  };

  var figures = invoice.computeInvoiceFigures(order);
  var checkout = pricing.computeTotals(order.items, order.coupon);

  assert.equal(figures.subtotal, checkout.subtotal);
  assert.equal(figures.discount, 150);
  assert.equal(figures.discount, checkout.discount);
  assert.equal(figures.tax, checkout.tax);
  assert.equal(figures.cgst, checkout.cgst);
  assert.equal(figures.sgst, checkout.sgst);
  assert.equal(figures.total, checkout.total);
  assert.deepEqual(figures.rows.map(function (row) {
    return [row.gstPercent, row.lineTax];
  }), [[5, 46.65], [12, 138.84]]);
});
