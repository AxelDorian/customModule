import { Component, Input, OnInit, AfterViewInit, OnDestroy, HostListener, Optional } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { getSearchTargetsForBuild, SearchTarget } from './external-search.constants';
import { assetBaseUrl } from '../state/asset-base.generated';

// Global tracking for component instances
declare global {
  interface Window {
    _externalSearchInstances?: ExternalSearchComponent[];
  }
}

@Component({
  selector: 'custom-external-search',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './external-search.component.html',
  styleUrl: './external-search.component.scss'
})
export class ExternalSearchComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() hostComponent?: any;

  searchTargets: SearchTarget[] = getSearchTargetsForBuild(assetBaseUrl);
  queries: string[] = [];
  shouldRender = false;
  primoHasResults = true;
  title = '';
  isExpanded = true;
  private customPackageBase = '';
  private readonly STORAGE_KEY = 'externalSearchExpanded';

  private readonly translations: Record<string, string> = {
    'en': 'This search at ...',
    'de': 'Die Suche in ...',
    'fr': 'Cette recherche dans ...',
    'it': 'Questa ricerca in ...'
  };

  constructor(@Optional() private translate?: TranslateService) {
    try {
      if (!window._externalSearchInstances) {
        window._externalSearchInstances = [];
      }
      window._externalSearchInstances.push(this);
      this.customPackageBase = this.detectCustomPackageBase();
      this.title = this.getTranslatedTitle();
      this.loadExpandedState();
    } catch (error) {
      console.error('[ExternalSearch] Initialization error:', error);
    }
  }

  private loadExpandedState(): void {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored !== null) {
        this.isExpanded = stored === 'true';
      }
    } catch (error) {
      // LocalStorage might not be available
    }
  }

  private getTranslatedTitle(): string {
    // Use TranslateService.currentLang from Primo's language setting
    const langCode = (this.translate?.currentLang as string)?.substring(0, 2).toLowerCase();
    if (langCode && this.translations[langCode]) {
      return this.translations[langCode];
    }
    return this.translations['en'];
  }

  private detectCustomPackageBase(): string {
    const scripts = Array.from(document.getElementsByTagName('script'));
    for (const script of scripts) {
      const src = script.src;
      if (src && src.includes('/custom/') && src.includes('remoteEntry.js')) {
        const match = src.match(/(.*\/custom\/[^\/]+)/);
        if (match) return match[1];
      }
    }
    return assetBaseUrl;
  }

  resolveImageUrl(path: string): string {
    if (!path || path.startsWith('http://') || path.startsWith('https://')) return path;
    const cleanPath = path.replace(/^\/+/, '');
    return `${this.customPackageBase}/${cleanPath}`;
  }

  ngAfterViewInit(): void {
    try {
      // Determine if Primo currently has results (hide on no-results pages)
      this.primoHasResults = this.checkPrimoHasResults();

      setTimeout(() => {
        const instances = window._externalSearchInstances || [];
        this.shouldRender = instances[instances.length - 1] === this;
      }, 0);
    } catch (error) {
      console.error('[ExternalSearch] AfterViewInit error:', error);
    }
  }

  private checkPrimoHasResults(): boolean {
    try {
      // Custom no-results component from this package
      if (document.querySelector('custom-no-results, .no-results-container')) {
        return false;
      }

      // Common Primo no-results markers
      const noResultSelectors = [
        '[data-testid="primo-zero-results"]',
        '.no-results',
        '.empty-search-results',
        '.search-no-results',
        '.no-results-message'
      ];
      for (const selector of noResultSelectors) {
        if (document.querySelector(selector)) {
          return false;
        }
      }

      // If there are result rows/elements, assume there are results
      const resultSelectors = [
        '.primo-result',
        '.search-results-list',
        '.results-list',
        '.recordList',
        '.mdc-data-table'
      ];
      for (const selector of resultSelectors) {
        if (document.querySelector(selector)) {
          return true;
        }
      }

      // Fallback: if we have a query, assume results exist until a no-results indication is found
      return this.queries.length > 0;
    } catch (error) {
      console.error('[ExternalSearch] Error checking Primo result state:', error);
      return true;
    }
  }

  ngOnInit(): void {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const query = urlParams.get('query') || urlParams.get('q') || '';
      
      if (query) {
        // Parse Primo advanced search format: field,operator,value,AND;field,operator,value
        // Extract all search terms and combine them
        const terms = query.split(/[,;]/)
          .filter((part, index, arr) => {
            // Keep only the value parts (every 3rd element starting from index 2)
            // and skip logical operators (AND, OR)
            const position = index % 4;
            return position === 2 && part && !['AND', 'OR'].includes(part.toUpperCase());
          });
        
        this.queries = terms.length > 0 ? terms : [query];
      } else {
        this.queries = [];
      }
    } catch (error) {
      console.error('[ExternalSearch] Init error:', error);
      this.queries = [];
    }
  }

  ngOnDestroy(): void {
    try {
      if (window._externalSearchInstances) {
        const index = window._externalSearchInstances.indexOf(this);
        if (index > -1) {
          window._externalSearchInstances.splice(index, 1);
        }
        if (window._externalSearchInstances.length === 0) {
          window._externalSearchInstances = undefined;
        }
      }
    } catch (error) {
      console.error('[ExternalSearch] Destroy error:', error);
    }
  }

  buildSearchUrl(target: SearchTarget): string {
    // Join multiple search terms with space
    const combinedQuery = this.queries.join(' ');
    const mappedQuery = target.mapping([combinedQuery], []);
    const encodedQuery = encodeURIComponent(mappedQuery);
    const language = target.language || '';
    return `${target.url}${encodedQuery}${language}`;
  }

  trackByName(index: number, target: SearchTarget): string {
    return target.name;
  }

  toggleExpanded(): void {
    try {
      this.isExpanded = !this.isExpanded;
      localStorage.setItem(this.STORAGE_KEY, String(this.isExpanded));
    } catch (error) {
      // LocalStorage might not be available
      this.isExpanded = !this.isExpanded;
    }
  }

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      this.toggleExpanded();
    }
  }

  trackClick(targetName: string): void {
    try {
      // Simple analytics tracking - can be extended with actual analytics service
      console.log('[ExternalSearch] Click:', targetName, {
        query: this.queries[0],
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      // Fail silently
    }
  }
}
