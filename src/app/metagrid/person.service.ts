import { Injectable, Optional } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { forkJoin, map, Observable, catchError, of, shareReplay, tap, take, mergeMap, from } from 'rxjs';
import { ApiResults, Person, ProvidersApiResponse, ProviderDetail } from './metagrid.models';
import { providerLabels, PERSONS_TTL_MS, PERSONS_MAX_ENTRIES, Locale, METAGRID_DEBUG, HTTPS_ENFORCED_PROVIDERS, HTTPS_ENFORCED_DOMAINS } from './metagrid.constants';

@Injectable()
export class PersonService {
  /** TTL for cached person results (ms). Adjust based on freshness needs. */
  // Use centralized constants (can be tuned in one place)
  private readonly PERSONS_TTL_MS = PERSONS_TTL_MS;
  private readonly PERSONS_MAX_ENTRIES = PERSONS_MAX_ENTRIES;

  /** Cache entry structure with timestamps for TTL + LRU tracking. */
  private gndRequestCache = new Map<string, { value$: Observable<Person[]>; created: number; lastAccess: number }>();
  /** Tracks keys currently being warmed to avoid duplicate in-flight warmups. */
  private inFlightWarm = new Set<string>();
  /** Optional simple stats (dev only). */
  public stats = { hits: 0, misses: 0, evictions: 0 };  
  
  // Cache for providers list from API
  private providersCache$?: Observable<ProviderDetail[]>;
  
  // In-memory map: slug -> ProviderDetail for fast lookup
  private providersBySlug = new Map<string, ProviderDetail>();

  constructor(@Optional() private http?: HttpClient) {
    // Eagerly fetch providers on service construction if http available
    if (this.http) {
      this.getAllProviders().subscribe();
    }
  }

  /** Clears the in-memory cache (useful for debugging or if data sources change). */
  clearCache() {
    this.gndRequestCache.clear();
    this.inFlightWarm.clear();
    this.stats = { hits: 0, misses: 0, evictions: 0 };
  }

  /**
   * Fetches all providers from api.metagrid.ch/providers.
   * Returns cached observable if already fetched.
   */
  getAllProviders(): Observable<ProviderDetail[]> {
    if (this.providersCache$) {
      return this.providersCache$;
    }

    if (!this.http) {
      if (METAGRID_DEBUG) {
        console.warn('[PersonService] HttpClient unavailable, cannot fetch providers');
      }
      return of([]);
    }

    if (METAGRID_DEBUG) {
      console.log('[Metagrid API] Fetching providers list');
    }
    this.providersCache$ = this.http.get<ProvidersApiResponse>('https://api.metagrid.ch/providers').pipe(
      map(response => response.providers || []),
      tap(providers => {
        // Build slug lookup map
        this.providersBySlug.clear();
        providers.forEach(p => this.providersBySlug.set(p.slug, p));
        if (METAGRID_DEBUG) {
          console.log('[Metagrid API] Loaded', providers.length, 'providers');
        }
      }),
      catchError(error => {
        // Always log API errors
        console.error('[Metagrid API] Failed to fetch providers:', error);
        this.providersCache$ = undefined; // Clear cache so retry is possible
        return of([]);
      }),
      shareReplay({ bufferSize: 1, refCount: false }) // Keep alive even when no subscribers
    );

    return this.providersCache$;
  }

  /**
   * Gets the localized label for a provider slug.
   * @param slug Provider slug (e.g., 'gnd', 'viaf')
   * @param lang Preferred language ('de', 'en', 'fr', 'it')
   * @returns Localized provider short description, or slug if not found
   */
  getProviderLabel(slug: string, lang: Locale = 'en'): string {
    const provider = this.providersBySlug.get(slug);
    
    if (provider) {
      // Find translation for requested language
      const translation = provider.provider_details.find(d => d.lang === lang);
      if (translation?.short_description) {
        return translation.short_description;
      }
      // If short_description missing, try name as fallback
      if (translation?.name) {
        return translation.name;
      }
      
      // Fallback to any available translation with fallback flag
      const fallbackTranslation = provider.provider_details.find(d => d.fallback);
      if (fallbackTranslation?.short_description) {
        return fallbackTranslation.short_description;
      }
      if (fallbackTranslation?.name) {
        return fallbackTranslation.name;
      }
    }

    // Ultimate fallback: static hardcoded labels or slug
    return providerLabels[slug] || slug;
  }

  getPersons(gnds: string, lang: Locale = 'en'): Observable<Person[] | null> {
    if (!this.http) {
      // Degrade gracefully when HttpClient is unavailable (host did not provide HttpClientModule)
      return of(null);
    }

    if (METAGRID_DEBUG) {
      console.log('PersonService.getPersons(): called with GNDs =', gnds);
    }

    // Split the GNDs into an array of individual IDs
    const gndsArray = gnds.split(',');

    // Create an array of observables for each query, using cache per-GND
    const requests = gndsArray.map((gnd) => this.fetchPersonsForGnd(gnd, lang));

    // Combine all the responses from the multiple requests
    return forkJoin(requests).pipe(
      map((results: Person[][]) => {
        // Flatten the array and remove any empty arrays
        const persons = results.flat();
        if (METAGRID_DEBUG) {
          console.log('PersonService.getPersons(): aggregated results', { queries: gndsArray.length, personsCount: persons.length });
        }

        // If we have any persons, return them as a single Persons object (or null if empty)
        return persons.length > 0 ? persons : null; // Return the list of persons or null
      })
    );
  }

  private fetchPersonsForGnd(gnd: string, lang: Locale = 'en'): Observable<Person[]> {
    const now = Date.now();
    const cacheKey = `${gnd}:${lang}`; // include language in key
    const existing = this.gndRequestCache.get(cacheKey);
    if (existing) {
      const age = now - existing.created;
      if (age < this.PERSONS_TTL_MS) {
        existing.lastAccess = now;
        this.stats.hits++;
        if (METAGRID_DEBUG) {
          console.log('[Metagrid API] Cache hit', { gnd, lang, ageMs: age, cacheKey });
          existing.value$.pipe(take(1)).subscribe(persons => {
            if (persons && persons.length > 0 && persons[0].resources && persons[0].resources.length > 0) {
              console.log('[Metagrid API] Sample cached link:', persons[0].resources[0].link.uri);
            }
          });
        }
        return existing.value$;
      } else {
        // Expired entry
        if (METAGRID_DEBUG) {
          console.log('[Metagrid API] Cache expired', { gnd, lang, ageMs: age });
        }
        this.gndRequestCache.delete(cacheKey);
      }
    }

    this.stats.misses++;
    const url = `https://api.metagrid.ch/search?group=1&skip=0&take=50&provider=gnd&query=${encodeURIComponent(gnd)}`;
    const start = performance.now?.() ?? Date.now();
    if (METAGRID_DEBUG) {
      console.log('[Metagrid API] Request →', { gnd, lang, url });
    }

    const value$ = this.http!.get<ApiResults>(url).pipe(
      map((response: ApiResults) => {
        const durationMs = (performance.now?.() ?? Date.now()) - start;
        if (METAGRID_DEBUG) {
          console.log('[Metagrid API] Response ✔', { gnd, durationMs, meta: response?.meta, concordancesCount: (response as any)?.concordances?.length ?? 0 });
        }

        if (!response || !response.concordances || response.concordances.length === 0) {
          if (METAGRID_DEBUG) {
            console.warn(`No valid "concordances" found for GND ${gnd}`);
          }
          return [];
        }

        return response.concordances.map((concordance) => {
          const resources = (concordance.resources || []).map((resource) => {
            const uri = resource.link?.uri || '';
            if (!uri && METAGRID_DEBUG) {
              console.warn('Missing URI for resource in concordance:', concordance);
            }
            const slug = resource.provider?.slug || '';
            const label = this.getProviderLabel(slug, lang);
            const normalizedUri = this.normalizeLink(slug, uri);
            if (METAGRID_DEBUG && uri !== normalizedUri) {
              console.log('[Metagrid] Normalized link', { slug, original: uri, normalized: normalizedUri });
            }
            return {
              link: { uri: normalizedUri },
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
        // Always log API errors
        console.error('[Metagrid API] Response ✖', { gnd, durationMs, status: error.status, message: error.message, url });
        // Remove failed cache entry (if any) so future attempts can retry.
        this.gndRequestCache.delete(cacheKey);
        return of([]);
      }),
      shareReplay({ bufferSize: 1, refCount: true })
    );

    this.gndRequestCache.set(cacheKey, { value$: value$, created: now, lastAccess: now });
    this.evictIfNeeded();
    return value$;
  }

  /** Proactively warm cache for a list of GNDs (distinct) without awaiting UI rendering. */
  preWarmPersons(gnds: string[] | string, lang: Locale = 'en', concurrency = 5): void {
    const list = Array.isArray(gnds) ? gnds : gnds.split(',');
    const distinct = Array.from(new Set(list.map(g => g.trim()).filter(Boolean)));
    if (!this.http) return;
    if (distinct.length === 0) return;
    if (METAGRID_DEBUG) {
      console.log('[Metagrid API] Pre-warm start', { count: distinct.length, lang });
    }

    from(distinct).pipe(
      mergeMap(gnd => {
        const key = `${gnd}:${lang}`;
        if (this.inFlightWarm.has(key)) {
          return of(null); // skip duplicate warm
        }
        const existing = this.gndRequestCache.get(key);
        if (existing && (Date.now() - existing.created) < this.PERSONS_TTL_MS) {
          // Already warm & fresh
          return of(null);
        }
        this.inFlightWarm.add(key);
        return this.fetchPersonsForGnd(gnd, lang).pipe(
          take(1),
          tap(() => this.inFlightWarm.delete(key)),
          catchError(() => {
            this.inFlightWarm.delete(key);
            return of(null);
          })
        );
      }, concurrency)
    ).subscribe({
      complete: () => {
        if (METAGRID_DEBUG) {
          console.log('[Metagrid API] Pre-warm complete');
        }
      }
    });
  }

  /** Evicts least-recently-accessed entries if cache size exceeds limit. */
  private evictIfNeeded(): void {
    if (this.gndRequestCache.size <= this.PERSONS_MAX_ENTRIES) return;
    let lruKey: string | undefined;
    let oldest = Infinity;
    for (const [key, entry] of this.gndRequestCache.entries()) {
      if (entry.lastAccess < oldest) {
        oldest = entry.lastAccess;
        lruKey = key;
      }
    }
    if (lruKey) {
      this.gndRequestCache.delete(lruKey);
      this.stats.evictions++;
      if (METAGRID_DEBUG) {
        console.log('[Metagrid API] Evicted LRU cache entry', { key: lruKey, oldestAgeMs: Date.now() - oldest });
      }
    }
  }

  // Removed unused handleError helper (was never referenced). Errors handled inline in pipes.

  /**
   * Normalizes external provider links before returning to the UI.
   * Upgrades HTTP to HTTPS for configured providers (by slug) or domains (by URL pattern).
   */
  private normalizeLink(slug: string, uri: string): string {
    if (!uri) return uri;
    
    // Check if already HTTPS
    if (uri.startsWith('https://')) {
      return uri;
    }
    
    // Only process HTTP links
    if (!uri.startsWith('http://')) {
      return uri;
    }
    
    // Strategy 1: Check by provider slug
    if ((HTTPS_ENFORCED_PROVIDERS as readonly string[]).includes(slug)) {
      if (METAGRID_DEBUG) {
        console.log('[Metagrid] Upgrading to HTTPS (slug match)', { slug, original: uri });
      }
      return 'https://' + uri.substring('http://'.length);
    }
    
    // Strategy 2: Check by domain pattern
    const lowerUri = uri.toLowerCase();
    for (const domain of HTTPS_ENFORCED_DOMAINS) {
      if (lowerUri.includes('://' + domain + '/') || lowerUri.includes('://' + domain)) {
        if (METAGRID_DEBUG) {
          console.log('[Metagrid] Upgrading to HTTPS (domain match)', { slug, domain, original: uri });
        }
        return 'https://' + uri.substring('http://'.length);
      }
    }
    
    return uri;
  }
}
