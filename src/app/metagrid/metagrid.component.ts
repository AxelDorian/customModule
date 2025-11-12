import { Component , inject, AfterViewInit, Input, Optional } from '@angular/core';
import { createFeatureSelector, createSelector, Store } from '@ngrx/store';
import { EMPTY, Observable, catchError, switchMap, of, map } from 'rxjs';

import { PersonService } from './person.service'
import { Person } from '../models/persons.model';
import { Doc } from '../models/doc.model';
import { TranslateService } from '@ngx-translate/core';

 

type SearchState = {searchParams: {q:String}, entities: Record<string, Doc>}

type FullDisplayState = {selectedRecordId:string};

const selectSearchState = createFeatureSelector<SearchState>('Search');

const selectSearchEntities = createSelector(selectSearchState, state => state.entities);

const selectFullDisplayState = createFeatureSelector<FullDisplayState>('full-display');

const selectFullDisplayRecordId = createSelector(selectFullDisplayState, state => state.selectedRecordId);

const selectFullDisplayRecord = createSelector(selectFullDisplayRecordId, selectSearchEntities, (recordId, searchEntities) => searchEntities[recordId]);

 

@Component({

  selector: 'custom-metagrid',

  templateUrl: './metagrid.component.html',

  styleUrls: ['./metagrid.component.scss']

})

 

export class MetagridComponent implements AfterViewInit {
  @Input() hostComponent: any = {};

  // Initialize with safe defaults so the template's async pipe never sees undefined
  searchState$: Observable<SearchState | null> = of(null);

  persons$: Observable<Person[] | null> = of(null);

  // Snapshot for template without async pipe/control-flow dependencies
  personsList: Person[] | null = null;
  // Precomputed filtered resources per person (excluding helveticat) to simplify template logic
  filteredPersonsResources: Record<string, number> = {};

  // Exclusion list handling (configurable via @Input)
  private excludedProvidersSet: Set<string> = new Set(['helveticat', 'histhub']);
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


  constructor(private personService: PersonService, @Optional() private store?: Store, private translate?: TranslateService){
    this.personService = personService;
    this.store = store;
  }

 

  ngAfterViewInit(){
    // Log that metagrid component has initialized - visible in host console
    console.log('MetagridComponent initialized', {
      hostComponent: this.hostComponent,
      hasHostComponent: !!this.hostComponent,
      hasStore: !!this.store,
      timestamp: new Date().toISOString()
    });

    // If Store is not available (e.g., smoke-test), fall back to hostComponent only
    if (!this.store) {
      console.warn('MetagridComponent: NGRX Store not available. Falling back to hostComponent only.');
      const gnds = this.getGndIds(undefined as unknown as Doc);
      console.log('MetagridComponent: lds50 from hostComponent:', this.hostComponent?.searchResult?.pnx?.display?.['lds50']);
      console.log('MetagridComponent: extracted GNDs (fallback):', gnds);
      this.persons$ = gnds ? this.personService.getPersons(gnds) : of(null);
      // Log subscription for diagnostics
      this.persons$.subscribe((persons) => {
        this.personsList = persons ?? null;
        console.log('MetagridComponent persons$ data (no store):', {
          personsCount: persons?.length || 0,
          persons: persons,
          timestamp: new Date().toISOString()
        });
      });
      return;
    }

    this.searchState$ = this.store.select(selectSearchState);

    this.persons$ = this.store.select(selectFullDisplayRecord).pipe(
      switchMap((record) => {
        const gnds = this.getGndIds(record);
        console.log('MetagridComponent: lds50 from store record:', record?.pnx?.display?.['lds50']);
        console.log('MetagridComponent: extracted GNDs (store):', gnds);
        if (gnds) {
          return this.personService.getPersons(gnds);
        } else {
          console.warn('MetagridComponent: No GNDs extracted from record.');
          return of(null);
        }
      }),

      catchError(error => {

        let errorMessage = `Error in MetagridComponent: (Status: ${error.status}): ${error.message}`;

        console.error(errorMessage, error);

        return of(null);

      })

    )
    // Subscribe to log the data from persons$
    this.persons$.subscribe((persons) => {
      this.personsList = persons ?? null;
      this.computeFilteredCounts();
      console.log('MetagridComponent persons$ data received:', {
        personsCount: persons?.length || 0,
        persons: persons,
        timestamp: new Date().toISOString()
      }); // This will log the array of persons, including the provider labels
    });
  }
 
  private getGndIds(record: Doc): string | null {
  const lds50 = this.hostComponent?.searchResult?.pnx?.display?.['lds50'] || [];
  console.log('getGndIds(): raw lds50 array from host:', lds50);

  type Lds50Entry = string;
  type NullableString = string | null;

  const aGnds: string[] = (lds50 as Lds50Entry[]).map((l: Lds50Entry): NullableString => {
    if (l.includes('(DE-588)')) {
      const gndStart = l.indexOf('(DE-588)') + '(DE-588)'.length;
      return l.substring(gndStart).trim(); // Extract the GND ID part after "(DE-588)"
    }
    return null;
  }).filter(Boolean) as string[]; // Filter out null values

  console.log('getGndIds(): extracted GND IDs:', aGnds);

  // If there are any GND IDs, return them joined by commas. Otherwise, return null.
  return aGnds.length > 0 ? aGnds.join(',') : null;
}


 
  // Simple i18n helper mirroring EthMetagridComponent
  // Returns translated text for key or falls back to provided per-language defaults
  getI18nText(key: string, fallback: { [lang: string]: string }): Observable<string> {
    // If TranslateService is not available for some reason, just return fallback synchronously
    if (!this.translate) {
      const lang = 'en';
      return of(fallback[lang] ?? Object.values(fallback)[0] ?? key);
    }
    return this.translate.get(key).pipe(
      map(value => {
        if (value === key) {
          const current = this.translate!.currentLang || 'en';
          return fallback[current] ?? fallback['en'] ?? key;
        }
        return value;
      })
    );
  }

  // Synchronous variant for templates where async pipe might not be available
  getI18nTextSync(key: string, fallback: { [lang: string]: string }): string {
    if (!this.translate) {
      return fallback['en'] ?? Object.values(fallback)[0] ?? key;
    }
    const value = this.translate.instant(key);
    if (value === key) {
      const current = this.translate.currentLang || 'en';
      return fallback[current] ?? fallback['en'] ?? key;
    }
    return value;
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

  /** Filtered resources for iteration in template */
  getFilteredResources(person: Person) {
    return (person.resources || []).filter(r => !this.excludedProvidersSet.has((r.provider.slug || '').toLowerCase()));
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