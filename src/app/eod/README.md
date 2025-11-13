# EOD Component

Angular 18 standalone component for E-Books on Demand (EOD) integration with books2ebooks service.

## Overview

The EOD component displays a button linking to the books2ebooks order form when a catalog record is marked as available for digitization. The button appears in the full display view for records containing the 'xeod' marker.

## Features

- **Conditional Display**: Button only shows when record has EOD marker
- **Multilingual Support**: Button text in German, English, French, and Italian
- **Type-Safe**: Full TypeScript interfaces for Primo data structures
- **Accessibility**: Proper ARIA attributes and semantic HTML
- **Security**: External link protection with `rel="noopener noreferrer"`

## Data Requirements

The component extracts data from the Primo record's PNX structure:

### Required Fields

1. **lds39** (display section)
   - Must contain the value `'xeod'` to trigger button display
   - Example: `pnx.display.lds39 = ['xeod']`

2. **sourcerecordid** (control section)
   - System number used to construct the order form URL
   - Example: `pnx.control.sourcerecordid = ['000123456']`

### Data Structure

```typescript
{
  searchResult: {
    pnx: {
      display: {
        lds39: ['xeod']  // Marker indicating EOD availability
      },
      control: {
        sourcerecordid: ['000123456']  // System number
      }
    }
  }
}
```

## Configuration

Configuration constants are defined in `eod.constants.ts`:

### EOD Service Settings

```typescript
EOD_BASE_URL = 'https://www.books2ebooks.eu/odm/orderformular.do'
FORMULAR_ID = '241'
```

### Field Markers

```typescript
EOD_MARKER = 'xeod'              // Value to look for in lds39
FIELD_LDS39 = 'lds39'            // Display field name
FIELD_SOURCERECORDID = 'sourcerecordid'  // Control field name
```

### Debug Mode

```typescript
EOD_DEBUG = false  // Set to true to enable console logging
```

## Button Text Translations

The component uses `TranslationHelperService` to provide multilingual button text:

| Language | Text |
|----------|------|
| English (en) | Order a digital copy |
| German (de) | Eine elektronische Kopie bestellen |
| French (fr) | Commander une copie électronique |
| Italian (it) | Ordinare una copia elettronica |

Translation key: `nui.customizing.eodbutton`

## Component Registration

The component is registered in `customComponentMappings.ts`:

```typescript
['nde-full-display-service-container-top', EODComponent]
```

This places the component in the service container section at the top of the full display view.

## URL Construction

When a record is eligible for EOD, the component constructs a URL to the books2ebooks order form:

```
https://www.books2ebooks.eu/odm/orderformular.do?formular_id=241&sys_id={sysno}
```

Where `{sysno}` is the value extracted from `sourcerecordid`.

## Styling

The component uses Material Design-inspired styling with:
- Primary color button with hover/focus states
- Smooth transitions for interactive states
- Proper focus indicators for accessibility
- Responsive design

## Troubleshooting

### Button Not Displaying

1. **Check lds39 field**:
   - Enable debug mode: Set `EOD_DEBUG = true` in `eod.constants.ts`
   - Check browser console for data extraction logs
   - Verify `lds39` field contains exactly `'xeod'` (case-sensitive)

2. **Check sourcerecordid field**:
   - Verify the control section contains `sourcerecordid`
   - Check if the value is a non-empty string

3. **Check component registration**:
   - Verify `customComponentMappings.ts` has the correct mapping
   - Clear browser cache and hard refresh

### Debug Mode

Enable debug logging by setting `EOD_DEBUG = true` in `eod.constants.ts`. This will log:
- Component initialization
- Data extraction from PNX
- Field values and marker matching
- Button visibility decision and reason
- Generated order URL

## Example Implementation

```typescript
// In a Primo record with EOD support:
{
  pnx: {
    display: {
      lds39: ['xeod'],
      title: ['Sample Book Title']
    },
    control: {
      sourcerecordid: ['000123456'],
      recordid: ['alma123456']
    }
  }
}

// Results in button linking to:
// https://www.books2ebooks.eu/odm/orderformular.do?formular_id=241&sys_id=000123456
```

## Integration with books2ebooks

The component integrates with the books2ebooks service operated by the German National Library. The service provides on-demand digitization of print materials from participating libraries.

### Service Parameters

- **formular_id**: Library-specific form identifier (configured as '241')
- **sys_id**: System number from the library catalog

## Changelog

### 2025-11-13
- Initial implementation as Angular 18 standalone component
- Added multilingual support (de/en/fr/it)
- Implemented conditional display based on lds39 marker
- Added type-safe data extraction from Primo PNX structure
- Created constants file for configuration management
- Added accessibility features and security attributes
