// Primo NDE Record Info Bookmarklet
// Shows record IDs and useful debug links in search results

(function() {
  console.log('[NDE Record Info] Starting...');

  // Helper to create a link
  function createLink(url, text) {
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.style.margin = '0 10px 0 0';
    a.style.color = '#069';
    a.style.textDecoration = 'underline';
    a.style.fontSize = '12px';
    a.textContent = text;
    return a;
  }

  // Extract record ID from various sources
  function getRecordId(item) {
    // Try data attribute
    let recId = item.getAttribute('data-recordid');
    if (recId) return recId;

    // Try finding in links
    const links = item.querySelectorAll('a[href*="docid="], a[href*="doc="]');
    for (const link of links) {
      const href = link.getAttribute('href') || '';
      const match = href.match(/(?:docid|doc)=([^&]+)/);
      if (match) return decodeURIComponent(match[1]);
    }

    // Try finding in any element with data-recordid
    const recIdEl = item.querySelector('[data-recordid]');
    if (recIdEl) return recIdEl.getAttribute('data-recordid');

    return null;
  }

  // Get VID from URL
  const vid = (location.search.match(/vid=([^&]+)/) || [])[1] || '';
  const instCode = (location.search.match(/inst=([^&]+)/) || [])[1] || '';

  // Find all search result items
  const items = document.querySelectorAll('nde-search-result-item, nde-result-item, [class*="search-result"]');
  console.log(`[NDE Record Info] Found ${items.length} result items`);

  let processed = 0;

  items.forEach((item) => {
    // Skip if already processed
    if (item.querySelector('.nde-record-info-display')) return;

    const recId = getRecordId(item);
    if (!recId) {
      console.log('[NDE Record Info] No record ID found for item:', item);
      return;
    }

    console.log('[NDE Record Info] Processing record:', recId);
    processed++;

    // Build URLs
    const baseUrl = location.origin + location.pathname;
    const searchParams = new URLSearchParams(location.search);
    
    // PNX URL
    const pnxUrl = `${baseUrl}fulldisplay?docid=${encodeURIComponent(recId)}&vid=${vid}&showPnx=true`;
    
    // Source Record URL
    const sourceUrl = `${baseUrl}sourceRecord?docId=${encodeURIComponent(recId)}&vid=${vid}`;
    
    // RIS URL (if applicable)
    const risUrl = `${location.origin}/primo_library/libweb/action/display.do?doc=${encodeURIComponent(recId)}&vid=${vid}&showRIS=true`;

    // Create info container
    const infoDiv = document.createElement('div');
    infoDiv.className = 'nde-record-info-display';
    infoDiv.style.marginTop = '10px';
    infoDiv.style.padding = '10px';
    infoDiv.style.backgroundColor = '#f0f0f0';
    infoDiv.style.borderLeft = '3px solid #069';
    infoDiv.style.fontSize = '12px';
    infoDiv.style.fontFamily = 'monospace';

    // Record ID display
    const idSpan = document.createElement('span');
    idSpan.style.fontWeight = 'bold';
    idSpan.style.color = '#333';
    idSpan.textContent = `Record ID: ${recId}`;
    infoDiv.appendChild(idSpan);
    infoDiv.appendChild(document.createElement('br'));

    // Links container
    const linksDiv = document.createElement('div');
    linksDiv.style.marginTop = '5px';
    linksDiv.appendChild(createLink(pnxUrl, 'Show PNX'));
    linksDiv.appendChild(createLink(sourceUrl, 'Show Source'));
    
    // Add RIS link for local records
    if (recId.includes('_INST')) {
      linksDiv.appendChild(createLink(risUrl, 'Show RIS'));
    }

    // Copy ID button
    const copyBtn = document.createElement('button');
    copyBtn.textContent = 'Copy ID';
    copyBtn.style.padding = '2px 8px';
    copyBtn.style.fontSize = '11px';
    copyBtn.style.cursor = 'pointer';
    copyBtn.style.marginLeft = '10px';
    copyBtn.onclick = () => {
      navigator.clipboard.writeText(recId);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => copyBtn.textContent = 'Copy ID', 1000);
    };
    linksDiv.appendChild(copyBtn);

    infoDiv.appendChild(linksDiv);

    // Insert at the end of the item
    item.appendChild(infoDiv);
  });

  console.log(`[NDE Record Info] Processed ${processed} items`);
  
  // Show notification
  const notification = document.createElement('div');
  notification.textContent = `Record Info: Processed ${processed} items`;
  notification.style.position = 'fixed';
  notification.style.top = '20px';
  notification.style.right = '20px';
  notification.style.background = '#4CAF50';
  notification.style.color = 'white';
  notification.style.padding = '15px 20px';
  notification.style.borderRadius = '5px';
  notification.style.zIndex = '999999';
  notification.style.fontSize = '14px';
  notification.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';
  document.body.appendChild(notification);

  setTimeout(() => notification.remove(), 3000);
})();
