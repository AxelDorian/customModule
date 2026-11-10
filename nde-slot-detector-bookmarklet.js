// Primo NDE Slot Detector Bookmarklet
// This bookmarklet helps identify available customization slots in Primo NDE

(function() {
  // Create a style for the overlay
  const style = document.createElement('style');
  style.textContent = `
    .nde-slot-highlight {
      outline: 2px solid #ff0000 !important;
      position: relative !important;
    }
    .nde-slot-label {
      position: absolute !important;
      top: -25px !important;
      left: 0 !important;
      background: #ff0000 !important;
      color: white !important;
      padding: 4px 8px !important;
      font-size: 12px !important;
      font-family: monospace !important;
      z-index: 99999 !important;
      border-radius: 3px !important;
      white-space: nowrap !important;
    }
    #nde-slot-panel {
      position: fixed !important;
      top: 10px !important;
      right: 10px !important;
      background: white !important;
      border: 2px solid #333 !important;
      padding: 15px !important;
      z-index: 999999 !important;
      max-height: 80vh !important;
      overflow-y: auto !important;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3) !important;
      font-family: monospace !important;
      font-size: 12px !important;
      width: 400px !important;
    }
    #nde-slot-panel h3 {
      margin: 0 0 10px 0 !important;
      font-size: 14px !important;
    }
    #nde-slot-panel button {
      margin: 5px 5px 10px 0 !important;
      padding: 5px 10px !important;
      cursor: pointer !important;
    }
    .nde-slot-item {
      padding: 5px !important;
      margin: 3px 0 !important;
      background: #f0f0f0 !important;
      border-left: 3px solid #069 !important;
      cursor: pointer !important;
    }
    .nde-slot-item:hover {
      background: #e0e0e0 !important;
    }
  `;
  document.head.appendChild(style);

  // Find all components with slot selectors
  const findSlots = () => {
    const slots = new Set();
    
    // Look for elements with common NDE slot patterns
    const elements = document.querySelectorAll('[class*="nde-"], [class*="prm-"]');
    
    elements.forEach(el => {
      const tagName = el.tagName.toLowerCase();
      if (tagName.startsWith('nde-') || tagName.startsWith('prm-')) {
        slots.add(tagName);
      }
    });

    // Also check for components with BaseCustomDirective
    const allElements = document.querySelectorAll('*');
    allElements.forEach(el => {
      const tagName = el.tagName.toLowerCase();
      if (tagName.includes('-')) {
        // Check if it might be a custom component slot
        const classes = el.className.toString();
        if (classes.includes('custom') || tagName.startsWith('custom-')) {
          slots.add(tagName);
        }
      }
    });

    return Array.from(slots).sort();
  };

  // Create or update the panel
  const createPanel = () => {
    let panel = document.getElementById('nde-slot-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'nde-slot-panel';
      document.body.appendChild(panel);
    }

    const slots = findSlots();

    panel.innerHTML = `
      <h3>Primo NDE Slots (${slots.length})</h3>
      <button onclick="this.parentElement.remove()">Close</button>
      <button onclick="console.log(${JSON.stringify(slots)})">Log to Console</button>
      <div style="margin-top: 10px;">
        ${slots.map(slot => `
          <div class="nde-slot-item" 
               onclick="
                 const el = document.querySelector('${slot}');
                 if (el) {
                   el.scrollIntoView({behavior: 'smooth', block: 'center'});
                   el.style.outline = '3px solid #ff0000';
                   setTimeout(() => el.style.outline = '', 2000);
                 }
                 console.log('Slot: ${slot}', el);
               ">
            ${slot}
          </div>
        `).join('')}
      </div>
    `;
  };

  // Run the detector
  createPanel();
  
  console.log('NDE Slot Detector loaded. Panel created on the right side.');
  console.log('Available slots:', findSlots());
})();
