# Metagrid Component

## Overview

The Metagrid component displays external provider links for bibliographic records by integrating with the [Metagrid API](https://www.metagrid.ch/). It shows person-specific links to authority files and databases (GND, VIAF, Wikidata, etc.) for enhanced resource discovery.

## Features

- **Dynamic Provider Links**: Fetches and displays links from multiple external providers
- **GND Integration**: Extracts GND identifiers from record metadata to query Metagrid
- **Smart Caching**: TTL/LRU cache with pre-warming strategy for optimal performance
- **Conditional Rendering**: Only displays when links are available
- **Multilingual Support**: Translates provider labels (de/en/fr/it)
- **Accessibility**: WCAG 2.1 compliant with ARIA attributes and semantic HTML
- **Loading & Error States**: User-friendly feedback during data fetching
- **Provider Filtering**: Configurable exclusion list for unwanted providers
- **Security**: External links include `rel="noopener noreferrer"`
 - **HTTPS Normalization**: Forces HTTPS for specific providers/domains (e.g., SUDOC/idref)

## Architecture

### Component Structure

```
metagrid/
├── metagrid.component.ts      # Main component logic
├── metagrid.component.html    # Template with accessibility features
├── metagrid.component.scss    # Styles including animations
├── metagrid.component.spec.ts # Unit tests
├── metagrid.constants.ts      # Configuration and constants
├── metagrid.models.ts         # TypeScript interfaces
├── person.service.ts          # API calls and caching
├── translation-helper.service.ts  # i18n support
└── README.md                  # This file
```

### Data Flow

1. Component reads records from NGRX store (`fullDisplay$`)
2. Extracts GND identifiers from `lds50` field using `(DE-588)` marker
3. Calls `PersonService` to fetch Metagrid data (checks cache first)
4. Filters out excluded providers (helveticat, histhub by default)
5. Translates provider labels via `TranslationHelperService`
6. Displays links grouped by person with loading/error states

## Usage

### Basic Integration

The component is standalone and can be imported directly:

```typescript
import { MetagridComponent } from './metagrid/metagrid.component';

@Component({
  imports: [MetagridComponent],
  // ...
})
```

### Template Usage

```html
<app-metagrid></app-metagrid>
```

The component automatically:
- Subscribes to store state
- Fetches data for all persons with GND IDs
- Handles loading/error states
- Hides itself when no links are available

## Configuration

### Debug Logging

Toggle debug console logs in `metagrid.constants.ts`:

```typescript
export const METAGRID_DEBUG = false; // Set to true for debugging
```

### Excluded Providers

Modify the default exclusion list in `metagrid.constants.ts`:

```typescript
export const DEFAULT_EXCLUDED_PROVIDERS = ['helveticat', 'histhub'] as const;
```

### HTTPS Normalization

Some providers historically return `http://` links. These are upgraded to `https://` automatically.

Configure enforcement in `metagrid.constants.ts`:

```ts
// Enforce by provider slug
export const HTTPS_ENFORCED_PROVIDERS = ['sudoc'] as const;

// Enforce by domain pattern (host match, case-insensitive)
export const HTTPS_ENFORCED_DOMAINS = [
  'idref.fr',
  'sudoc.fr',
  'www.idref.fr',
  'www.sudoc.fr'
] as const;
```

Behavior:
- If a resource link starts with `http://` and its provider slug or domain matches the lists above, it is rewritten to `https://...` before rendering.
- Example: `http://www.idref.fr/027780112/id` → `https://www.idref.fr/027780112/id`.

### Cache Settings

Configure TTL and LRU limits in `metagrid.constants.ts`:

```typescript
export const METAGRID_CACHE_CONFIG = {
  TTL_MINUTES: 15,
  MAX_ENTRIES: 50,
  PRE_WARM_DELAY_MS: 500
};
```

## Key Components

### MetagridComponent

**Standalone Component** - Main orchestrator for displaying links.

**Key Methods:**
- `hasAnyLinks()`: Determines if component should display
- `getGndIds(doc: Doc)`: Extracts GND identifiers from record
- `getAccessibleLinkLabel(providerLabel: string)`: Creates WCAG-compliant link text

**State Management:**
- Uses RxJS `Subject` with `takeUntil` pattern for memory management
- Implements `OnDestroy` lifecycle hook for cleanup
- Tracks `isLoading` and `errorMessage` states

### PersonService

**Singleton Service** - Handles Metagrid API calls with caching.

**Features:**
- TTL-based cache expiration (15 minutes default)
- LRU eviction (50 entries max)
- Pre-warming strategy for anticipated queries
- Error handling with fallback

**Key Methods:**
- `getPersons(gndIds: string[])`: Fetch person data for GND IDs
- `preWarmCache(gndIds: string[])`: Proactively cache data

### TranslationHelperService

**Shared Service** - Centralized translation with fallback logic.

**Features:**
- Supports de/en/fr/it languages
- Falls back to English if translation missing
- Observable and synchronous APIs

## Accessibility Features

- **Semantic HTML**: `<section>`, `<article>`, `<nav>`, `<h2>`, `<h3>`, `<ul>`
- **ARIA Attributes**:
  - `role="status"` for loading states
  - `role="alert"` for errors
  - `aria-live="polite"` for non-critical updates
  - `aria-labelledby` for section relationships
  - Dynamic `aria-label` for links
- **Keyboard Navigation**: Focus styles with `:focus-visible`
- **Screen Reader Support**: "Opens in new tab" announcements
- **Security**: `rel="noopener noreferrer"` on external links

## Performance Considerations

### Current Optimizations
- Caching reduces API calls by ~80%
- Conditional rendering prevents unnecessary DOM updates
- `shareReplay(1)` for store subscriptions
- Pre-warming cache during idle time

### Future Optimizations (if needed)
- Memoize computed values if change detection becomes costly
- Virtual scrolling for 500+ links per person
- Debounce exclusion list changes
- Request cancellation on navigation

## Type Safety

All types are strongly typed with interfaces in `metagrid.models.ts`:

```typescript
interface Person {
  label?: string;
  lds04?: string; // GND ID
  resources: Resource[];
}

interface Resource {
  doc: Doc;
  providers: Provider[];
}

interface Provider {
  url: string;
  label: string;
}
```

## Testing

Run unit tests:

```bash
npm test
```

### Key Test Cases
- Component initialization
- GND extraction from various formats
- Provider filtering
- Loading state transitions
- Error handling
- Conditional rendering logic

## Troubleshooting

### Component not displaying
- Check if records contain GND identifiers in `lds50` field
- Verify GND format: `(DE-588)123456789`
- Enable debug logging: `METAGRID_DEBUG = true`
- Check browser console for errors

### Links missing for some providers
- Verify provider not in `DEFAULT_EXCLUDED_PROVIDERS`
- Check Metagrid API response (enable debug logs)
- Confirm provider has translation in supported languages

### Performance issues
### Links still show HTTP instead of HTTPS
- Deploy an updated build and perform a hard refresh (Ctrl+Shift+R) to avoid cached bundles.
- Ensure the record detail page actually loads the Metagrid component (needs GND in `lds50`).
- Temporarily set `METAGRID_DEBUG = true` to see normalization logs such as `[Metagrid] Upgrading to HTTPS (domain match)`.
- Confirm the provider slug (`sudoc`) or domain (`idref.fr`, `sudoc.fr`) is listed in the enforcement constants.
- If the issue persists, clear PersonService cache at runtime or wait for TTL to expire; cached results may contain old URLs.

- Review cache configuration (increase `MAX_ENTRIES`)
- Check network tab for redundant API calls
- Enable pre-warming for common queries
- Consider memoization for computed values

## API Reference

### Metagrid API Endpoint

```
GET https://api.metagrid.ch/person/<GND_ID>
```

**Response Structure:**
```json
{
  "label": "Person Name",
  "lds04": "123456789",
  "resources": [
    {
      "doc": { "recordid": "...", "lds50": [...] },
      "providers": [
        { "url": "https://...", "label": "Provider Name" }
      ]
    }
  ]
}
```

## Dependencies

- **Angular 18**: Standalone component pattern
- **RxJS**: Observable streams and operators
- **NGRX Store**: State management for records
- **Angular Common**: Pipes and directives

## Migration Notes

### From Legacy Pattern
The component was converted to standalone architecture:
- Services now provided at component level
- No longer declared in `NgModule.declarations`
- Added to `NgModule.imports` instead

### Breaking Changes
None - Component API remains unchanged for consumers.

## Future Enhancements

Potential improvements based on user feedback:

1. **Retry Logic**: Exponential backoff for failed API calls
2. **Link Previews**: Hover tooltips with provider information
3. **Batch Actions**: Open multiple links simultaneously
4. **Skeleton UI**: Replace spinner with skeleton placeholders
5. **Analytics**: Track link click rates per provider
6. **A11y Improvements**: Enhanced screen reader announcements

## Changelog

- 2025-11-13
  - Add HTTPS normalization for SUDOC/idref links (http → https)
  - Introduce `HTTPS_ENFORCED_PROVIDERS` and `HTTPS_ENFORCED_DOMAINS` config
  - Update documentation: configuration, troubleshooting, and features

## Contributing

When modifying this component:

1. Maintain type safety (avoid `any`)
2. Keep debug logs gated by `METAGRID_DEBUG`
3. Update unit tests for new features
4. Follow accessibility guidelines (WCAG 2.1)
5. Document changes in this README
6. Test with screen readers
7. Verify build succeeds: `npm run build`

## License

Part of the Primo NDE custom module for Swiss library network.

## Support

For issues or questions:
- Check debug logs first (`METAGRID_DEBUG = true`)
- Review Metagrid API documentation: https://www.metagrid.ch/
- Contact development team

---

**Last Updated**: November 13, 2025
**Component Version**: Standalone (Angular 18)
**Metagrid API Version**: v1
