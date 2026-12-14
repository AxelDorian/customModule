const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { updateFallbackFooterStylesheetLinks } = require('../scripts/update-fallback-footer-links');

test('fallback footer stylesheet links follow the active view and update on subsequent builds', (t) => {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'fallback-footers-'));
  t.after(() => fs.rmSync(tempRoot, { recursive: true, force: true }));

  const locales = ['en', 'de', 'fr', 'it'];
  for (const locale of locales) {
    fs.writeFileSync(
      path.join(tempRoot, `footer_${locale}.html`),
      '<link href="./header.css" rel="stylesheet">'
    );
  }

  updateFallbackFooterStylesheetLinks('/nde/custom/41SNL_54_INST-bsg_nde', tempRoot);
  for (const locale of locales) {
    const footer = fs.readFileSync(path.join(tempRoot, `footer_${locale}.html`), 'utf8');
    assert.equal(
      footer,
      '<link href="/nde/custom/41SNL_54_INST-bsg_nde/assets/header-footer/header.css" rel="stylesheet" type="text/css">'
    );
  }

  updateFallbackFooterStylesheetLinks('/nde/custom/41SNL_53_INST-posters_nde/', tempRoot);
  for (const locale of locales) {
    const footer = fs.readFileSync(path.join(tempRoot, `footer_${locale}.html`), 'utf8');
    assert.equal(
      footer,
      '<link href="/nde/custom/41SNL_53_INST-posters_nde/assets/header-footer/header.css" rel="stylesheet" type="text/css">'
    );
  }

  updateFallbackFooterStylesheetLinks('/nde/custom/41SNL_51_INST-helveticat_nde', tempRoot);
  for (const locale of locales) {
    const footer = fs.readFileSync(path.join(tempRoot, `footer_${locale}.html`), 'utf8');
    assert.equal(
      footer,
      '<link href="/nde/custom/41SNL_51_INST-helveticat_nde/assets/header-footer/header.css" rel="stylesheet" type="text/css">'
    );
  }
});

test('fallback footer update fails explicitly when a footer has no stylesheet link', (t) => {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'fallback-footers-missing-'));
  t.after(() => fs.rmSync(tempRoot, { recursive: true, force: true }));

  for (const locale of ['en', 'de', 'fr', 'it']) {
    fs.writeFileSync(path.join(tempRoot, `footer_${locale}.html`), '<html></html>');
  }

  assert.throws(
    () => updateFallbackFooterStylesheetLinks('/nde/custom/example', tempRoot),
    /Could not find a stylesheet link/
  );
});
