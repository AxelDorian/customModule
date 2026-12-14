const fs = require('fs');
const path = require('path');

const locales = ['en', 'de', 'fr', 'it'];
const stylesheetLinkPattern = /<link href="[^"]*" rel="stylesheet"(?: type="text\/css")?>/;

function updateFallbackFooterStylesheetLinks(assetBaseUrl, footerDirectory) {
  if (typeof assetBaseUrl !== 'string' || assetBaseUrl.trim() === '') {
    throw new Error('ASSET_BASE_URL must be set to update fallback footer stylesheets.');
  }

  const normalizedAssetBaseUrl = assetBaseUrl.trim().replace(/\/+$/, '');
  const stylesheetHref = `${normalizedAssetBaseUrl}/assets/header-footer/header.css`;

  for (const locale of locales) {
    const footerPath = path.join(footerDirectory, `footer_${locale}.html`);
    const footerContent = fs.readFileSync(footerPath, 'utf8');

    if (!stylesheetLinkPattern.test(footerContent)) {
      throw new Error(`Could not find a stylesheet link in ${footerPath}.`);
    }

    const updatedFooter = footerContent.replace(
      stylesheetLinkPattern,
      `<link href="${stylesheetHref}" rel="stylesheet" type="text/css">`
    );

    if (updatedFooter !== footerContent) {
      fs.writeFileSync(footerPath, updatedFooter);
    }
  }
}

module.exports = { updateFallbackFooterStylesheetLinks };
