import "@angular/compiler";
import { AppModule } from './app/app.module';
import {bootstrap} from "@angular-architects/module-federation-tools";
import { HttpBackend, HttpClient } from '@angular/common/http';
import { MockHttpBackend } from './app/metagrid/mock-http-backend';

export const bootstrapRemoteApp = (bootstrapOptions: any) => {
   return bootstrap(AppModule(bootstrapOptions), {
    production: true,
    appType: 'microfrontend'
  }).then(r => {
    console.log('custom remote app bootstrap success!', r);
    return r
  });
}

/**
 * Returns mock providers for smoke-testing.
 * This allows test-local.html to inject a mock HTTP backend.
 */
export function getMockProvidersForTest() {
  return [
    { provide: HttpBackend, useClass: MockHttpBackend },
    HttpClient, // Ensure HttpClient is also provided
  ];
}

