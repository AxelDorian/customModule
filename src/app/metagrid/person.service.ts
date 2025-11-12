import { Injectable, Optional } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { forkJoin, map, Observable, throwError, catchError, of, shareReplay } from 'rxjs';
import { ApiResults, Person } from '../models/persons.model';
import { providerLabels } from '../models/provider-labels'; // Import the providerLabels mapping

@Injectable()
export class PersonService {
  // Cache per single GND: stores cold shared observables of Person[] for each GND
  private gndRequestCache = new Map<string, Observable<Person[]>>();

  constructor(@Optional() private http?: HttpClient) {}

  /** Clears the in-memory cache (useful for debugging or if data sources change). */
  clearCache() {
    this.gndRequestCache.clear();
  }

  getPersons(gnds: string): Observable<Person[] | null> {
    if (!this.http) {
      // Degrade gracefully when HttpClient is unavailable (host did not provide HttpClientModule)
      return of(null);
    }

    console.log('PersonService.getPersons(): called with GNDs =', gnds);

    // Split the GNDs into an array of individual IDs
    const gndsArray = gnds.split(',');

    // Create an array of observables for each query, using cache per-GND
    const requests = gndsArray.map((gnd) => this.fetchPersonsForGnd(gnd));

    // Combine all the responses from the multiple requests
    return forkJoin(requests).pipe(
      map((results: Person[][]) => {
        // Flatten the array and remove any empty arrays
        const persons = results.flat();
        console.log('PersonService.getPersons(): aggregated results', { queries: gndsArray.length, personsCount: persons.length });

        // If we have any persons, return them as a single Persons object (or null if empty)
        return persons.length > 0 ? persons : null; // Return the list of persons or null
      })
    );
  }

  private fetchPersonsForGnd(gnd: string): Observable<Person[]> {
    // If cached, reuse the shared observable
    const existing = this.gndRequestCache.get(gnd);
    if (existing) {
      console.log('[Metagrid API] Cache hit for GND', gnd);
      return existing;
    }

    const url = `https://api.metagrid.ch/search?group=1&skip=0&take=50&provider=gnd&query=${encodeURIComponent(gnd)}`;
    const start = performance.now?.() ?? Date.now();
    console.log('[Metagrid API] Request →', { gnd, url });

    const request$ = this.http!.get<ApiResults>(url).pipe(
      map((response: ApiResults) => {
        const durationMs = (performance.now?.() ?? Date.now()) - start;
        console.log('[Metagrid API] Response ✔', { gnd, durationMs, meta: response?.meta, concordancesCount: (response as any)?.concordances?.length ?? 0 });

        if (!response || !response.concordances || response.concordances.length === 0) {
          console.warn(`No valid "concordances" found for GND ${gnd}`);
          return [];
        }

        return response.concordances.map((concordance) => {
          const resources = (concordance.resources || []).map((resource) => {
            const uri = resource.link?.uri || '';
            if (!uri) {
              console.warn(`Missing URI for resource in concordance:`, concordance);
            }
            const slug = resource.provider?.slug || '';
            const label = providerLabels[slug] || 'Unknown Provider';
            return {
              link: { uri },
              metadata: {
                first_name: resource.metadata?.first_name || '',
                last_name: resource.metadata?.last_name || '',
                birth_date: (resource as any)?.metadata?.birth_date,
                death_date: (resource as any)?.metadata?.death_date,
              },
              provider: { slug, label },
            };
          });
          resources.sort((a, b) => a.provider.label.localeCompare(b.provider.label));
          return {
            id: concordance.id,
            name: concordance.name || '',
            uri: concordance.uri || '',
            resources,
          };
        });
      }),
      catchError((error: HttpErrorResponse) => {
        const durationMs = (performance.now?.() ?? Date.now()) - start;
        console.error('[Metagrid API] Response ✖', { gnd, durationMs, status: error.status, message: error.message, url });
        return of([]);
      }),
      // Share and cache the last successful emission so repeated subscribers don't refetch
      shareReplay({ bufferSize: 1, refCount: true })
    );

    this.gndRequestCache.set(gnd, request$);
    return request$;
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = '';

    if (error.error instanceof ErrorEvent) {
      errorMessage = `Client error (Network?): ${error.error.message}`;
    } else {
      errorMessage = `Server error (Status: ${error.status}): ${error.message}`;
    }

    console.error('Caught error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
