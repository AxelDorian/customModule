const test = require('node:test');
const assert = require('node:assert/strict');
const { shouldExcludeHeaderHtml } = require('../scripts/package-utils');

test('localized headers are included in Helveticat packages and excluded from other views', () => {
  for (const locale of ['de', 'en', 'fr', 'it']) {
    assert.equal(shouldExcludeHeaderHtml(`header_${locale}.html`, 'helveticat'), false);
    assert.equal(shouldExcludeHeaderHtml(`header_${locale}.html`, 'posters'), true);
    assert.equal(shouldExcludeHeaderHtml(`header_${locale}.html`, 'bsg'), true);
  }

  assert.equal(shouldExcludeHeaderHtml('header.html', 'helveticat'), true);
});
