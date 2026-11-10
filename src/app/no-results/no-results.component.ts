import { Component, OnInit, OnDestroy, Input, Optional, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import {
  SearchLink,
  TRANSLATIONS,
  buildSearchLinks
} from './no-results.constants';

@Component({
  selector: 'custom-no-results',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './no-results.component.html',
  styleUrls: ['./no-results.component.scss']
})
export class NoResultsComponent implements OnInit, OnDestroy, AfterViewInit {
  @Input() parentCtrl: any;
  @ViewChild('root', { static: false }) root?: ElementRef<HTMLElement>;
  
  searchTerm = '';
  searchLinks: SearchLink[] = [];
  translations: typeof TRANSLATIONS['en'] = TRANSLATIONS['en'];
  currentLanguage = 'en';
  showCopyFeedback = false;
  private langChangeSubscription?: Subscription;

  constructor(private host: ElementRef<HTMLElement>, @Optional() private translate?: TranslateService) {}

  ngOnInit(): void {
    try {
      // Get initial language from TranslateService (Primo's language setting)
      this.updateLanguage((this.translate?.currentLang as string) || 'en');
      
      // Extract search term from parent controller or URL
      this.searchTerm = this.parentCtrl?.term || this.getSearchTermFromUrl();
      this.initializeSearchLinks();

      // Subscribe to language changes
      if (this.translate?.onLangChange) {
        this.langChangeSubscription = this.translate.onLangChange.subscribe(event => {
          this.updateLanguage(event.lang);
        });
      }
    } catch (error) {
      console.error('[NoResults] Init error:', error);
    }
  }

  ngOnDestroy(): void {
    // Unsubscribe from language changes
    if (this.langChangeSubscription) {
      this.langChangeSubscription.unsubscribe();
    }
  }

  ngAfterViewInit(): void {
    // No-op; DOM is ready for keyboard nav
  }

  onKeydown(event: KeyboardEvent): void {
    const keys = ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (!keys.includes(event.key)) return;

    const container = this.host?.nativeElement as HTMLElement;
    if (!container) return;

    const focusables = Array.from(container.querySelectorAll<HTMLElement>('a.search-link, button.copy-button'));
    if (focusables.length === 0) return;

    const active = document.activeElement as HTMLElement | null;
    let index = Math.max(0, focusables.findIndex(el => el === active));

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        index = (index + 1) % focusables.length;
        event.preventDefault();
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
        index = (index - 1 + focusables.length) % focusables.length;
        event.preventDefault();
        break;
      case 'Home':
        index = 0;
        event.preventDefault();
        break;
      case 'End':
        index = focusables.length - 1;
        event.preventDefault();
        break;
    }

    focusables[index]?.focus();
  }

  private getSearchTermFromUrl(): string {
    const urlParams = new URLSearchParams(window.location.search);
    
    // Check for browseQuery or query parameter
    const queryParam = urlParams.get('browseQuery') || urlParams.get('query') || urlParams.get('q') || '';
    
    if (queryParam) {
      // Parse Primo format and extract terms
      // Format is typically: "any,contains,search term,AND" or "field1,contains,term1,AND,field2,contains,term2,AND"
      const terms = queryParam.split(/[,;]/)
        .filter((part, index) => {
          const position = index % 4;
          return position === 2 && part && part.trim() && !['AND', 'OR', 'NOT'].includes(part.trim().toUpperCase());
        })
        .map(term => decodeURIComponent(term.trim()));
      
      return terms.length > 0 ? terms.join(' ') : decodeURIComponent(queryParam);
    }
    
    return '';
  }

  private initializeSearchLinks(): void {
    try {
      this.searchLinks = buildSearchLinks(this.searchTerm);
    } catch (error) {
      console.error('[NoResults] Error building search links:', error);
      this.searchLinks = [];
    }
  }

  trackByName(index: number, link: SearchLink): string {
    return link.name;
  }

  trackClick(linkName: string, category?: string): void {
    try {
      // Analytics tracking - can be extended with actual analytics service
      console.log('[NoResults] External link clicked:', {
        linkName,
        category: category || 'unknown',
        searchTerm: this.searchTerm,
        language: this.currentLanguage,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      // Fail silently
    }
  }

  async copySearchTerm(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.searchTerm);
      this.showCopyFeedback = true;
      
      // Hide feedback after 2 seconds
      setTimeout(() => {
        this.showCopyFeedback = false;
      }, 2000);
      
      // Analytics tracking
      console.log('[NoResults] Search term copied:', {
        searchTerm: this.searchTerm,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('[NoResults] Copy failed:', error);
      // Fallback for older browsers
      this.fallbackCopy();
    }
  }

  private fallbackCopy(): void {
    try {
      const textArea = document.createElement('textarea');
      textArea.value = this.searchTerm;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      
      this.showCopyFeedback = true;
      setTimeout(() => {
        this.showCopyFeedback = false;
      }, 2000);
    } catch (error) {
      console.error('[NoResults] Fallback copy failed:', error);
    }
  }

  private updateLanguage(lang: string): void {
    this.currentLanguage = lang;
    this.translations = TRANSLATIONS[lang] || TRANSLATIONS['en'];
  }
}
