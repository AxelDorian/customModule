import { Component, AfterViewInit, Input, Optional, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { createFeatureSelector, createSelector, Store } from '@ngrx/store';
import { Observable, catchError, switchMap, of, map, Subject, takeUntil } from 'rxjs';

import { PersonService } from './person.service'
import { Person, Doc } from './metagrid.models';
import { TranslationHelperService } from './translation-helper.service';
import { METAGRID_DEBUG, GND_MARKER, FIELD_LDS50, DEFAULT_EXCLUDED_PROVIDERS } from './metagrid.constants';

/**
 * Interface for the host component structure injected by Primo.
 * Represents the search result record containing bibliographic data.
 */
interface HostComponent {
  searchResult?: {
    pnx?: {
      display?: {
        lds50?: string[];
        [key: string]: any;
      };
      control?: {
        recordid?: string[];
        [key: string]: any;
      };
      addata?: {
        [key: string]: any;
      };
    };
  };
}

type SearchState = {
  searchParams: { q: string };
  entities: Record<string, Doc>;
};

type FullDisplayState = {
  selectedRecordId: string;
};

const selectSearchState = createFeatureSelector<SearchState>('Search');

const selectSearchEntities = createSelector(selectSearchState, state => state.entities);

const selectFullDisplayState = createFeatureSelector<FullDisplayState>('full-display');

const selectFullDisplayRecordId = createSelector(selectFullDisplayState, state => state.selectedRecordId);

const selectFullDisplayRecord = createSelector(selectFullDisplayRecordId, selectSearchEntities, (recordId, searchEntities) => searchEntities[recordId]);

 

@Component({
  selector: 'custom-metagrid',
  standalone: true,
  imports: [CommonModule],
  providers: [PersonService, TranslationHelperService],
  templateUrl: './metagrid.component.html',
  styleUrls: ['./metagrid.component.scss']
})

 

export class MetagridComponent implements AfterViewInit, OnDestroy {
  @Input() hostComponent: HostComponent = {};

  persons$: Observable<Person[] | null> = of(null);

  // Snapshot for template without async pipe/control-flow dependencies
  personsList: Person[] | null = null;
  // Precomputed filtered resources per person (excluding helveticat) to simplify template logic
  filteredPersonsResources: Record<string, number> = {};

  // Loading and error state management
  isLoading = false;
  errorMessage: string | null = null;

  // Subject to manage subscription lifecycle
  private destroy$ = new Subject<void>();

  // Exclusion list handling (configurable via @Input)
  private excludedProvidersSet: Set<string> = new Set(DEFAULT_EXCLUDED_PROVIDERS);
  @Input('excludedProviders')
  set excludedProvidersInput(value: string | string[] | null | undefined) {
    const list = this.normalizeExcluded(value);
    this.excludedProvidersSet = new Set(list);
    // Recompute counts when exclusion changes
    this.computeFilteredCounts();
  }
  get excludedProviders(): string[] {
    return Array.from(this.excludedProvidersSet);
  }


  constructor(
    private personService: PersonService,
    private i18n: TranslationHelperService,
    @Optional() private store?: Store
  ) {}

 

  ngAfterViewInit(){
    // Log that metagrid component has initialized - visible in host console
    if (METAGRID_DEBUG) {
      console.log('MetagridComponent initialized', {
        hostComponent: this.hostComponent,
        hasHostComponent: !!this.hostComponent,
        hasStore: !!this.store,
        timestamp: new Date().toISOString()
      });
    }

    // If Store is not available (e.g., smoke-test), fall back to hostComponent only
    if (!this.store) {
      if (METAGRID_DEBUG) {
        console.warn('MetagridComponent: NGRX Store not available. Falling back to hostComponent only.');
      }
      const gnds = this.getGndIds(undefined as unknown as Doc);
      if (METAGRID_DEBUG) {
        console.log('MetagridComponent: lds50 from hostComponent:', this.hostComponent?.searchResult?.pnx?.display?.[FIELD_LDS50]);
        console.log('MetagridComponent: extracted GNDs (fallback):', gnds);
      }
      const lang = this.i18n.getCurrentLanguage();
      // Pre-warm cache proactively so UI render is instant
      if (gnds) {
        this.isLoading = true;
        this.errorMessage = null;
        this.personService.preWarmPersons(gnds, lang);
      }
      this.persons$ = gnds ? this.personService.getPersons(gnds, lang) : of(null);
      // Log subscription for diagnostics
      this.persons$.pipe(
        takeUntil(this.destroy$)
      ).subscribe({
        next: (persons) => {
          this.personsList = persons ?? null;
          this.isLoading = false;
          if (METAGRID_DEBUG) {
            console.log('MetagridComponent persons$ data (no store):', {
              personsCount: persons?.length || 0,
              persons: persons,
              timestamp: new Date().toISOString()
            });
          }
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = this.i18n.getI18nTextSync('customizing.addon.metagrid.error', {
            de: 'Fehler beim Laden der Metagrid-Links',
            en: 'Error loading Metagrid links',
            fr: 'Erreur lors du chargement des liens Metagrid',
            it: 'Errore nel caricamento dei link Metagrid'
          });
          console.error('MetagridComponent error (no store):', error);
        }
      });
      return;
    }

    this.persons$ = this.store.select(selectFullDisplayRecord).pipe(
      switchMap((record) => {
        const gnds = this.getGndIds(record);
        if (METAGRID_DEBUG) {
          console.log('MetagridComponent: lds50 from store record:', record?.pnx?.display?.[FIELD_LDS50]);
          console.log('MetagridComponent: extracted GNDs (store):', gnds);
        }
        if (gnds) {
          this.isLoading = true;
          this.errorMessage = null;
          const lang = this.i18n.getCurrentLanguage();
          // Pre-warm cache so subsequent subscribers / UI is instant
          this.personService.preWarmPersons(gnds, lang);
          return this.personService.getPersons(gnds, lang);
        } else {
          if (METAGRID_DEBUG) {
            console.warn('MetagridComponent: No GNDs extracted from record.');
          }
          this.isLoading = false;
          return of(null);
        }
      }),

      catchError(error => {
        // Always log errors, even in production
        console.error(`Error in MetagridComponent: (Status: ${error.status}): ${error.message}`, error);
        this.isLoading = false;
        this.errorMessage = this.i18n.getI18nTextSync('customizing.addon.metagrid.error', {
          de: 'Fehler beim Laden der Metagrid-Links',
          en: 'Error loading Metagrid links',
          fr: 'Erreur lors du chargement des liens Metagrid',
          it: 'Errore nel caricamento dei link Metagrid'
        });
        return of(null);
      })

    )
    // Subscribe to log the data from persons$
    this.persons$.pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (persons) => {
        this.personsList = persons ?? null;
        this.isLoading = false;
        this.computeFilteredCounts();
        if (METAGRID_DEBUG) {
          console.log('MetagridComponent persons$ data received:', {
            personsCount: persons?.length || 0,
            persons: persons,
            timestamp: new Date().toISOString()
          }); // This will log the array of persons, including the provider labels
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = this.i18n.getI18nTextSync('customizing.addon.metagrid.error', {
          de: 'Fehler beim Laden der Metagrid-Links',
          en: 'Error loading Metagrid links',
          fr: 'Erreur lors du chargement des liens Metagrid',
          it: 'Errore nel caricamento dei link Metagrid'
        });
        console.error('MetagridComponent subscription error:', error);
      }
    });
  }

  ngOnDestroy(): void {
    // Complete the destroy$ subject to unsubscribe all observables
    this.destroy$.next();
    this.destroy$.complete();
  }
 
  private getGndIds(record: Doc): string | null {
  const lds50 = this.hostComponent?.searchResult?.pnx?.display?.[FIELD_LDS50] || [];
  if (METAGRID_DEBUG) {
    console.log('getGndIds(): raw lds50 array from host:', lds50);
  }

  type Lds50Entry = string;
  type NullableString = string | null;

  const aGnds: string[] = (lds50 as Lds50Entry[]).map((l: Lds50Entry): NullableString => {
    if (l.includes(GND_MARKER)) {
      const gndStart = l.indexOf(GND_MARKER) + GND_MARKER.length;
      return l.substring(gndStart).trim(); // Extract the GND ID part after marker
    }
    return null;
  }).filter(Boolean) as string[]; // Filter out null values

  if (METAGRID_DEBUG) {
    console.log('getGndIds(): extracted GND IDs:', aGnds);
  }

  // If there are any GND IDs, return them joined by commas. Otherwise, return null.
  return aGnds.length > 0 ? aGnds.join(',') : null;
}


 
  /** Delegated to shared helper service */
  getI18nText(key: string, fallback: { [lang: string]: string }): Observable<string> {
    return this.i18n.getI18nText(key, fallback);
  }

  /** Delegated to shared helper service */
  getI18nTextSync(key: string, fallback: { [lang: string]: string }): string {
    return this.i18n.getI18nTextSync(key, fallback);
  }

  /** Compute number of non-helveticat links per person for template conditional rendering */
  private computeFilteredCounts() {
    const persons = this.personsList || [];
    this.filteredPersonsResources = persons.reduce((acc, p) => {
      const count = (p.resources || []).filter(r => !this.excludedProvidersSet.has((r.provider.slug || '').toLowerCase())).length;
      acc[p.id] = count;
      return acc;
    }, {} as Record<string, number>);
  }

  /** Helper used by template to decide if a person has displayable links */
  hasDisplayableLinks(person: Person): boolean {
    return (this.filteredPersonsResources[person.id] ?? 0) > 0;
  }

  /** Check if any person in the list has displayable links */
  hasAnyLinks(): boolean {
    if (!this.personsList || this.personsList.length === 0) return false;
    return this.personsList.some(p => this.hasDisplayableLinks(p));
  }

  /** Filtered resources for iteration in template */
  getFilteredResources(person: Person) {
    return (person.resources || []).filter(r => !this.excludedProvidersSet.has((r.provider.slug || '').toLowerCase()));
  }

  /** 
   * Generates accessible ARIA label for external links.
   * Includes provider name and notification that link opens in new tab.
   * @param providerLabel The display label of the provider
   * @returns Localized accessible label string
   */
  getAccessibleLinkLabel(providerLabel: string): string {
    const opensInNewTab = this.i18n.getI18nTextSync('customizing.addon.metagrid.opensInNewTab', {
      de: 'öffnet in neuem Tab',
      en: 'opens in new tab',
      fr: 'ouvre dans un nouvel onglet',
      it: 'apre in una nuova scheda'
    });
    return `${providerLabel} (${opensInNewTab})`;
  }

  /** Returns formatted display string: "First Last (YYYY–YYYY)" if available, else person.name with dates trimmed to years */
  getDisplayName(person: Person): string {
    // Prefer first resource's person metadata if present
    const firstRes = (person.resources || [])[0];
    const first = firstRes?.metadata?.first_name || '';
    const last = firstRes?.metadata?.last_name || '';
    const years = this.getLifeYears(person);
    if (first || last) {
      const full = `${first} ${last}`.trim().replace(/\s+/g, ' ');
      return years ? `${full} (${years})` : full;
    }
    // Fallback: strip any full dates in person.name to years
    const stripped = (person.name || '').replace(/(\d{4})-\d{2}-\d{2}/g, '$1');
    // If there are two years in sequence, format with en dash
    const yearMatches = stripped.match(/\b(\d{4})\b/g);
    if (yearMatches && yearMatches.length >= 2) {
      // Replace first two occurrences with formatted range
      const [y1, y2] = yearMatches;
      return stripped.replace(/\b\d{4}\b.*\b\d{4}\b/, `${y1}–${y2}`);
    }
    return stripped;
  }

  /** Extract a concise year range (e.g., 1921–1990) from the first resource with dates */
  getLifeYears(person: Person): string {
    const withDates = (person.resources || []).find(r => r.metadata?.birth_date || r.metadata?.death_date);
    if (!withDates) return '';
    const birth = this.extractYear(withDates.metadata.birth_date);
    const death = this.extractYear(withDates.metadata.death_date);
    // Mixed formatting: en dash for full ranges, hyphen for open-ended
    if (birth && death) return `${birth}–${death}`; // en dash
    if (birth) return `${birth}-`; // open-ended birth
    if (death) return `-${death}`; // open-ended death
    return '';
  }

  private extractYear(dateStr?: string): string | null {
    if (!dateStr) return null;
    const m = dateStr.match(/^(\d{4})/);
    return m ? m[1] : null;
  }

  /** Normalize various input shapes to a clean lowercase string array */
  private normalizeExcluded(value: string | string[] | null | undefined): string[] {
    if (Array.isArray(value)) {
      return value
        .filter(Boolean)
        .map(v => String(v).toLowerCase().trim())
        .filter(v => v.length > 0);
    }
    if (typeof value === 'string') {
      return value
        .split(/[;,\s]+/)
        .map(v => v.toLowerCase().trim())
        .filter(v => v.length > 0);
    }
    // Default to existing set
    return Array.from(this.excludedProvidersSet);
  }


}