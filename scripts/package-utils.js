function shouldExcludeHeaderHtml(entryName, addonName) {
    return entryName === 'header.html' ||
        (addonName !== 'helveticat' && /^header_[a-z]{2}\.html$/.test(entryName));
}

module.exports = { shouldExcludeHeaderHtml };
