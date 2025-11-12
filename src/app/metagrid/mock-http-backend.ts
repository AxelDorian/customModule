import { HttpEvent, HttpRequest, HttpResponse, HttpBackend } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { ApiResults } from '../models/persons.model';

/**
 * Mock HTTP backend for smoke-testing PersonService without a real API.
 * Returns sample metagrid.ch API responses for GND queries.
 */
export class MockHttpBackend implements HttpBackend {
  handle(req: HttpRequest<any>): Observable<HttpEvent<any>> {
    // Check if this is a metagrid.ch API request
    if (req.url.includes('api.metagrid.ch/search')) {
      // Extract GND from URL
      const urlParams = new URLSearchParams(req.url.split('?')[1]);
      const gnd = urlParams.get('query') || 'unknown';

      // Return mock data matching raw API structure (PersonService will add labels)
      const mockResponse: ApiResults = {
        meta: { total: 1 },
        concordances: [
          {
            id: `mock-concordance-${gnd}`,
            name: `Mock Person for GND ${gnd}`,
            uri: `https://d-nb.info/gnd/${gnd}`,
            resources: [
              {
                link: { uri: `https://data.bnf.fr/ark:/12148/cb123456` },
                metadata: {
                  first_name: 'Johann',
                  last_name: 'Sebastian',
                },
                provider: {
                  slug: 'bnf',
                },
              },
              {
                link: { uri: `https://viaf.org/viaf/12345678` },
                metadata: {
                  first_name: 'Johann',
                  last_name: 'Sebastian',
                },
                provider: {
                  slug: 'viaf',
                },
              },
              {
                link: { uri: `https://d-nb.info/gnd/${gnd}` },
                metadata: {
                  first_name: 'Johann',
                  last_name: 'Sebastian',
                },
                provider: {
                  slug: 'gnd',
                },
              },
            ],
          },
        ],
      };

      console.log('[MockHttpBackend] Returning mock response for:', req.url);
      return of(new HttpResponse({ status: 200, body: mockResponse }));
    }

    // For non-metagrid requests, return 404
    console.warn('[MockHttpBackend] No mock for:', req.url);
    return of(new HttpResponse({ status: 404, body: null }));
  }
}
