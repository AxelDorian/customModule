# Primo NDE Slot Detector Bookmarklet

This bookmarklet helps you identify available customization slots in Primo NDE (New Discovery Experience).

## Installation

1. Create a new bookmark in your browser
2. Name it "NDE Slot Detector"
3. Copy the code below and paste it as the URL/Location

## Bookmarklet Code

```javascript
javascript:(function(){const s=document.createElement('style');s.textContent='.nde-slot-overlay{outline:3px solid #FF9800!important;position:relative!important;background:rgba(255,152,0,0.08)!important;min-height:20px!important}.nde-slot-label{position:absolute!important;top:0!important;left:0!important;background:#FF9800!important;color:#fff!important;padding:6px 12px!important;font-size:12px!important;font-family:monospace!important;font-weight:bold!important;z-index:99998!important;white-space:nowrap!important;box-shadow:0 2px 6px rgba(0,0,0,0.3)!important;cursor:pointer!important;pointer-events:auto!important}.nde-custom-overlay{outline:3px solid #4CAF50!important;background:rgba(76,175,80,0.08)!important}.nde-custom-label{background:#4CAF50!important}#nde-toggle-btn{position:fixed!important;bottom:20px!important;right:20px!important;background:#FF9800!important;color:#fff!important;border:none!important;padding:12px 20px!important;font-size:14px!important;font-weight:bold!important;border-radius:50px!important;cursor:pointer!important;z-index:999999!important;box-shadow:0 4px 12px rgba(0,0,0,0.3)!important}#nde-toggle-btn:hover{background:#F57C00!important;transform:scale(1.05)!important}';document.head.appendChild(s);let labelsVisible=false;const findAndLabelComponents=()=>{document.querySelectorAll('.nde-slot-overlay,.nde-custom-overlay').forEach(el=>{el.classList.remove('nde-slot-overlay','nde-custom-overlay')});document.querySelectorAll('.nde-slot-label,.nde-custom-label').forEach(el=>el.remove());const labeled=new Set();const processedComponents=new Set();document.querySelectorAll('*').forEach(el=>{const tag=el.tagName.toLowerCase();if(tag.startsWith('custom-')){el.classList.add('nde-custom-overlay');const label=document.createElement('div');label.className='nde-slot-label nde-custom-label';label.textContent=`✓ ${tag}`;label.onclick=()=>console.log('Custom component:',tag,el);if(!el.style.position||el.style.position==='static'){el.style.position='relative'}el.insertBefore(label,el.firstChild);labeled.add(tag);return}if((tag.startsWith('nde-')||tag.startsWith('prm-'))&&!processedComponents.has(tag)){processedComponents.add(tag);const firstOfType=document.querySelector(tag);if(firstOfType){firstOfType.classList.add('nde-slot-overlay');if(!firstOfType.style.position||firstOfType.style.position==='static'){firstOfType.style.position='relative'}const label=document.createElement('div');label.className='nde-slot-label';const count=document.querySelectorAll(tag).length;label.textContent=`📍 ${tag}${count>1?' (×'+count+')':''}`;label.onclick=(e)=>{e.stopPropagation();const slots=[`${tag}-before`,`${tag}-after`];const slotList=slots.map(s=>`  • ${s}`).join('\\n');navigator.clipboard.writeText(`['${tag}-after', YourComponent]`);alert(`Component: ${tag}\\nInstances: ${count}\\n\\nAvailable slots:\\n${slotList}\\n\\nCopied to clipboard:\\n['${tag}-after', YourComponent]`);console.log('Component:',tag,'Count:',count,'Slots:',slots,'First element:',firstOfType)};firstOfType.insertBefore(label,firstOfType.firstChild);labeled.add(tag)}}});console.log('NDE Slot Detector: Labeled',labeled.size,'component types');return labeled.size};const toggleLabels=()=>{labelsVisible=!labelsVisible;const btn=document.getElementById('nde-toggle-btn');if(labelsVisible){const count=findAndLabelComponents();btn.textContent=`Hide Labels (${count})`;btn.style.background='#F57C00'}else{document.querySelectorAll('.nde-slot-overlay,.nde-custom-overlay').forEach(el=>{el.classList.remove('nde-slot-overlay','nde-custom-overlay')});document.querySelectorAll('.nde-slot-label,.nde-custom-label').forEach(el=>el.remove());btn.textContent='Show Slot Labels';btn.style.background='#FF9800'}};let btn=document.getElementById('nde-toggle-btn');if(!btn){btn=document.createElement('button');btn.id='nde-toggle-btn';btn.textContent='Show Slot Labels';btn.onclick=toggleLabels;document.body.appendChild(btn)}toggleLabels();console.log('NDE Slot Detector loaded. Click button to toggle labels.')})();
```

## Usage

1. Navigate to any Primo NDE page
2. Click the bookmarklet
3. A **floating button** appears in the bottom-right corner
4. Click the button to **toggle labels on/off**
5. When enabled, you'll see:
   - **📍 Orange labels** - Available slot directives (e.g., `nde-filters-group-after`)
   - **✓ Green labels** - Your active custom components (e.g., `custom-external-search`)

## Features

- **Direct on-page labeling** - Labels appear directly on components, not in a popup
- **Orange outlines & labels** - Show where you can inject custom components
- **Green outlines & labels** - Show your deployed customizations
- **Clickable labels** - Click any label to:
  - Copy the slot mapping code to clipboard
  - See usage example in an alert
  - Log component details to console
- **Toggle on/off** - Clean interface, show labels only when needed
- **No clutter** - Labels positioned at top-left of each component
- **Persistent button** - Floating button stays accessible

## How to Use

1. **Enable labels** - Click the floating button to show all slot labels
2. **Find your component** - Look for components with **📍** (orange) where you want to inject
3. **Click the label** - It will:
   - Copy `['nde-filters-group-after', YourComponent]` to clipboard
   - Show usage instructions
   - Log details to console
4. **Paste in customComponentMappings.ts**:
   ```typescript
   ['nde-filters-group-after', ExternalSearchComponent]
   ```
5. **Disable labels** - Click button again to hide and clean up the page

## Differences from Primo VE

Primo NDE uses:
- Angular (not AngularJS)
- Component tag names like `nde-search-result-list` (not `parent-ctrl` attributes)
- Different slot naming conventions
- Module federation for custom components

## For Developers

To find customizable slots in Primo NDE:
1. Look for components with `hostDirectives: [BaseCustomDirective]`
2. Check the Ex Libris documentation for available slots
3. Use this bookmarklet to see what's on the current page

Common customizable slots:
- `nde-filters-group-after`
- `nde-search-result-list`
- `nde-full-display-details`
- `nde-get-it`
- And many more...

## Source Code

The full, readable source code is in `nde-slot-detector-bookmarklet.js`

---

# Primo NDE Record Info Bookmarklet

Shows record IDs and debug links in search results.

## Bookmarklet Code

```javascript
javascript:(function(){console.log('[NDE Record Info] Starting...');function createLink(url,text){const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.style.margin='0 10px 0 0';a.style.color='#069';a.style.textDecoration='underline';a.style.fontSize='12px';a.textContent=text;return a}function getRecordId(item){let recId=item.getAttribute('data-recordid');if(recId)return recId;const links=item.querySelectorAll('a[href*="docid="],a[href*="doc="]');for(const link of links){const href=link.getAttribute('href')||'';const match=href.match(/(?:docid|doc)=([^&]+)/);if(match)return decodeURIComponent(match[1])}const recIdEl=item.querySelector('[data-recordid]');if(recIdEl)return recIdEl.getAttribute('data-recordid');return null}const vid=(location.search.match(/vid=([^&]+)/)||[])[1]||'';const items=document.querySelectorAll('nde-search-result-item,nde-result-item,[class*="search-result"]');console.log(`[NDE Record Info] Found ${items.length} result items`);let processed=0;items.forEach(item=>{if(item.querySelector('.nde-record-info-display'))return;const recId=getRecordId(item);if(!recId){console.log('[NDE Record Info] No record ID found for item:',item);return}console.log('[NDE Record Info] Processing record:',recId);processed++;const baseUrl=location.origin+location.pathname;const pnxUrl=`${baseUrl}fulldisplay?docid=${encodeURIComponent(recId)}&vid=${vid}&showPnx=true`;const sourceUrl=`${baseUrl}sourceRecord?docId=${encodeURIComponent(recId)}&vid=${vid}`;const risUrl=`${location.origin}/primo_library/libweb/action/display.do?doc=${encodeURIComponent(recId)}&vid=${vid}&showRIS=true`;const infoDiv=document.createElement('div');infoDiv.className='nde-record-info-display';infoDiv.style.marginTop='10px';infoDiv.style.padding='10px';infoDiv.style.backgroundColor='#f0f0f0';infoDiv.style.borderLeft='3px solid #069';infoDiv.style.fontSize='12px';infoDiv.style.fontFamily='monospace';const idSpan=document.createElement('span');idSpan.style.fontWeight='bold';idSpan.style.color='#333';idSpan.textContent=`Record ID: ${recId}`;infoDiv.appendChild(idSpan);infoDiv.appendChild(document.createElement('br'));const linksDiv=document.createElement('div');linksDiv.style.marginTop='5px';linksDiv.appendChild(createLink(pnxUrl,'Show PNX'));linksDiv.appendChild(createLink(sourceUrl,'Show Source'));if(recId.includes('_INST')){linksDiv.appendChild(createLink(risUrl,'Show RIS'))}const copyBtn=document.createElement('button');copyBtn.textContent='Copy ID';copyBtn.style.padding='2px 8px';copyBtn.style.fontSize='11px';copyBtn.style.cursor='pointer';copyBtn.style.marginLeft='10px';copyBtn.onclick=()=>{navigator.clipboard.writeText(recId);copyBtn.textContent='Copied!';setTimeout(()=>copyBtn.textContent='Copy ID',1000)};linksDiv.appendChild(copyBtn);infoDiv.appendChild(linksDiv);item.appendChild(infoDiv)});console.log(`[NDE Record Info] Processed ${processed} items`);const notification=document.createElement('div');notification.textContent=`Record Info: Processed ${processed} items`;notification.style.position='fixed';notification.style.top='20px';notification.style.right='20px';notification.style.background='#4CAF50';notification.style.color='white';notification.style.padding='15px 20px';notification.style.borderRadius='5px';notification.style.zIndex='999999';notification.style.fontSize='14px';notification.style.boxShadow='0 4px 12px rgba(0,0,0,0.3)';document.body.appendChild(notification);setTimeout(()=>notification.remove(),3000)})();
```

## Features

- Shows record ID for each search result
- "Show PNX" link - view full PNX XML
- "Show Source" link - view source record
- "Show RIS" link - download RIS format (for local records)
- "Copy ID" button - copy record ID to clipboard
- Console logging for debugging
- Visual notification when complete

## Source Code

Full readable code in `nde-record-info-bookmarklet.js`
