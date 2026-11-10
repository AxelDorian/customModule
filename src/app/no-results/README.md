# No Results Component

## Overview
The NoResults component displays when a search returns zero results. It shows a helpful message with search suggestions and provides links to external search resources where users can continue their search.

## Features
- **Internationalization (i18n)**: Supports 4 languages (English, German, French, Italian) with automatic detection
- **Search Term Display**: Shows the original search query in a highlighted format
- **Search Suggestions**: Provides localized tips for improving search results
- **External Search Links**: Links to 14 alternative search systems organized by category
- **Query Parsing**: Extracts search terms from both simple and advanced Primo query formats
- **Constants Configuration**: Centralized configuration for easy maintenance
- **Error Handling**: Graceful error handling with console logging
- **Memory Management**: Implements OnDestroy lifecycle hook for cleanup

## Component Registration
- **Slot**: `nde-search-no-results-after`
- **Location**: Appears after the standard "no results" message in Primo NDE
- **Selector**: `custom-no-results`

## External Search Systems
1. HelveticAll
2. Swisscovery
3. RenouVaud
4. Réseau romand
5. réroDoc
6. Sistema bibliotecario ticinese
7. swisscollections
8. e-npa
9. e-manuscripta
10. e-rara
11. DNB (Deutsche Nationalbibliothek)
12. BnF (Bibliothèque nationale de France)
13. WorldCat
14. Google Scholar

## Technical Details

### Search Term Extraction
The component extracts search terms from the URL using two methods:
1. **Simple Query**: Reads directly from `query` or `q` parameter
2. **Advanced Query**: Parses Primo's `field,operator,value,logicalOp` format

Example advanced query:
```
?query=any,contains,test,AND;title,contains,example
```
Extracts: "test example"

### Files
- **no-results.component.ts**: Component logic with i18n support and search term extraction
- **no-results.component.html**: Localized template with card layout and links
- **no-results.component.scss**: Material Design styling
- **no-results.constants.ts**: Configuration file with translations and search system definitions

## Usage
The component automatically activates when Primo returns zero search results. No user interaction required - it appears in the designated slot with alternative search options.

## Customization

### Adding/Modifying Search Links
Edit the `SEARCH_LINKS_CONFIG` array in `no-results.constants.ts`:
```typescript
{
  name: 'System Name',
  urlTemplate: 'https://example.com/search?q={term}',
  category: 'library' | 'digital' | 'international'
}
```
The `{term}` placeholder will be replaced with the encoded search term.

### Adding Translations
Add new language entries to the `TRANSLATIONS` object in `no-results.constants.ts`:
```typescript
es: {
  title: 'No se encontraron resultados',
  searchFor: 'Su búsqueda de',
  // ... other fields
}
```

### Language Detection
The component automatically detects the browser language using `navigator.languages`. Supported languages: en, de, fr, it. Falls back to English if the browser language is not supported.

## Error Handling
All operations wrapped in try-catch blocks with console error logging:
```typescript
console.error('[NoResults] Init error:', error);
```
